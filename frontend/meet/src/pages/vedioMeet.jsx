import { useRef, useState, useEffect } from "react";
import TextField from "@mui/material/TextField";
import io from "socket.io-client";
import VideocamIcon from "@mui/icons-material/Videocam";
import VideocamOffIcon from "@mui/icons-material/VideocamOff";
import styles from "../style/vedioComponent.module.css";
import IconButton from "@mui/material/IconButton";
import CallEndIcon from "@mui/icons-material/CallEnd";
import MicIcon from "@mui/icons-material/Mic";
import MicOffIcon from "@mui/icons-material/MicOff";
import ScreenShareIcon from "@mui/icons-material/ScreenShare";
import StopScreenShareIcon from "@mui/icons-material/StopScreenShare";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
import Badge from "@mui/material/Badge";
import ChatIcon from "@mui/icons-material/Chat";
import { useNavigate } from "react-router-dom";
import server from "../environment";

const server_url = server;

const FALLBACK_ICE_SERVERS = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
  { urls: "stun:stun2.l.google.com:19302" },
  { urls: "stun:stun.cloudflare.com:3478" },
];

const normalizeRoomPath = () => {
  const cleaned = window.location.pathname.replace(/^\/+|\/+$/g, "");
  return cleaned || "default";
};

export default function VideoMeetComponent() {
  const socketRef = useRef(null);
  const socketIdRef = useRef(null);
  const localVideoref = useRef(null);

  const peerConfigRef = useRef({ iceServers: FALLBACK_ICE_SERVERS });
  const iceServersPromiseRef = useRef(null);
  const permissionsPromiseRef = useRef(null);

  const connectionsRef = useRef({});
  const pendingCandidatesRef = useRef({});
  const remoteStreamsRef = useRef({});
  const participantNamesRef = useRef({});
  const videoRef = useRef([]);

  const [videoAvailable, setVideoAvailable] = useState(false);
  const [audioAvailable, setAudioAvailable] = useState(false);

  const [video, setVideo] = useState(false);
  const [audio, setAudio] = useState(false);
  const [screen, setScreen] = useState(false);
  const [screenAvailable, setScreenAvailable] = useState(false);

  const [showModal, setModal] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth > 860 : false
  );
  const showModalRef = useRef(showModal);

  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [newMessages, setNewMessages] = useState(0);

  const [askForUsername, setAskForUsername] = useState(true);
  const [username, setUsername] = useState("");
  const usernameRef = useRef("Guest");

  const [videos, setVideos] = useState([]);
  const [socketConnected, setSocketConnected] = useState(false);
  const [copied, setCopied] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState({});
  const remoteVideoElsRef = useRef({});

  const routeTo = useNavigate();

  useEffect(() => {
    showModalRef.current = showModal;
    if (showModal) {
      setNewMessages(0);
    }
  }, [showModal]);

  const silence = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const oscillator = ctx.createOscillator();
      const dst = oscillator.connect(ctx.createMediaStreamDestination());
      oscillator.start();
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      const track = dst.stream.getAudioTracks()[0];
      track.enabled = false;
      track._isDummy = true;
      return track;
    } catch {
      return null;
    }
  };

  const black = ({ width = 640, height = 480 } = {}) => {
    const canvas = Object.assign(document.createElement("canvas"), { width, height });
    canvas.getContext("2d").fillRect(0, 0, width, height);
    const stream = canvas.captureStream();
    const track = stream.getVideoTracks()[0];
    track.enabled = false;
    track._isDummy = true;
    return track;
  };

  const createFallbackStream = () => {
    const tracks = [black(), silence()].filter(Boolean);
    return new MediaStream(tracks);
  };

  const acquireUserMedia = async (wantVideo, wantAudio) => {
    let rawStream = null;
    let gotVideo = false;
    let gotAudio = false;

    if (navigator.mediaDevices?.getUserMedia && (wantVideo || wantAudio)) {
      try {
        rawStream = await navigator.mediaDevices.getUserMedia({
          video: wantVideo,
          audio: wantAudio,
        });
        gotVideo = rawStream.getVideoTracks().length > 0;
        gotAudio = rawStream.getAudioTracks().length > 0;
      } catch {
        // Retry individually if one device/permission failed
        if (wantAudio) {
          try {
            const aStream = await navigator.mediaDevices.getUserMedia({
              video: false,
              audio: true,
            });
            rawStream = aStream;
            gotAudio = aStream.getAudioTracks().length > 0;
          } catch {
            gotAudio = false;
          }
        }
        if (wantVideo) {
          try {
            const vStream = await navigator.mediaDevices.getUserMedia({
              video: true,
              audio: false,
            });
            if (rawStream) {
              vStream.getVideoTracks().forEach((t) => rawStream.addTrack(t));
            } else {
              rawStream = vStream;
            }
            gotVideo = vStream.getVideoTracks().length > 0;
          } catch {
            gotVideo = false;
          }
        }
      }
    }

    const finalStream = rawStream || new MediaStream();
    if (finalStream.getVideoTracks().length === 0) {
      finalStream.addTrack(black());
    }
    if (finalStream.getAudioTracks().length === 0) {
      const dummyAudio = silence();
      if (dummyAudio) finalStream.addTrack(dummyAudio);
    }

    return { stream: finalStream, gotVideo, gotAudio };
  };

  const setLocalPreview = (stream) => {
    window.localStream = stream;
    if (localVideoref.current) {
      localVideoref.current.srcObject = stream;
      localVideoref.current.muted = true;
    }
  };

  useEffect(() => {
    let active = true;

    const fetchIceServers = async () => {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3500);
        const res = await fetch(`${server_url}/api/v1/turn`, {
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data?.iceServers) && data.iceServers.length > 0) {
            peerConfigRef.current = { iceServers: data.iceServers };
          }
        }
      } catch (e) {
        console.log("Using fallback STUN servers:", e.message);
      }
    };

    iceServersPromiseRef.current = fetchIceServers();

    const initPermissions = async () => {
      setScreenAvailable(Boolean(navigator.mediaDevices?.getDisplayMedia));
      const { stream, gotVideo, gotAudio } = await acquireUserMedia(true, true);
      if (!active) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      setVideoAvailable(gotVideo);
      setAudioAvailable(gotAudio);
      setVideo(gotVideo);
      setAudio(gotAudio);
      setLocalPreview(stream);
    };

    permissionsPromiseRef.current = initPermissions();

    return () => {
      active = false;
      try {
        window.localStream?.getTracks().forEach((t) => t.stop());
      } catch {}
      Object.values(connectionsRef.current).forEach((pc) => {
        try {
          pc.close();
        } catch {}
      });
      connectionsRef.current = {};
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (localVideoref.current && window.localStream) {
      localVideoref.current.srcObject = window.localStream;
      localVideoref.current.muted = true;
    }
  }, [askForUsername]);

  const replaceTrackInPeers = async (kind, newTrack) => {
    if (!newTrack) return;
    for (const peerId of Object.keys(connectionsRef.current)) {
      const pc = connectionsRef.current[peerId];
      if (!pc) continue;
      const sender = pc.getSenders().find((s) => s.track && s.track.kind === kind);
      if (sender) {
        try {
          await sender.replaceTrack(newTrack);
        } catch (e) {
          console.log("replaceTrack error:", e);
        }
      } else if (window.localStream) {
        try {
          pc.addTrack(newTrack, window.localStream);
        } catch (e) {
          console.log("addTrack error:", e);
        }
      }
    }
  };

  const createPeerConnection = (socketListId) => {
    if (connectionsRef.current[socketListId]) {
      return connectionsRef.current[socketListId];
    }

    const pc = new RTCPeerConnection(peerConfigRef.current);
    connectionsRef.current[socketListId] = pc;

    pc.onicecandidate = (event) => {
      if (event.candidate != null && socketRef.current) {
        socketRef.current.emit(
          "signal",
          socketListId,
          JSON.stringify({ ice: event.candidate })
        );
      }
    };

    pc.oniceconnectionstatechange = async () => {
      const state = pc.iceConnectionState;
      setVideos((prev) =>
        prev.map((v) =>
          v.socketId === socketListId ? { ...v, iceState: state } : v
        )
      );
      if (state === "failed" && socketRef.current && socketIdRef.current) {
        try {
          if (typeof pc.restartIce === "function") {
            pc.restartIce();
          }
          const offer = await pc.createOffer({ iceRestart: true });
          await pc.setLocalDescription(offer);
          socketRef.current.emit(
            "signal",
            socketListId,
            JSON.stringify({ sdp: pc.localDescription })
          );
        } catch (e) {
          console.log("ICE restart error:", e);
        }
      }
    };

    pc.ontrack = (event) => {
      let stream = event.streams && event.streams[0];
      if (!stream) {
        if (!remoteStreamsRef.current[socketListId]) {
          remoteStreamsRef.current[socketListId] = new MediaStream();
        }
        stream = remoteStreamsRef.current[socketListId];
        if (!stream.getTracks().some((t) => t.id === event.track.id)) {
          stream.addTrack(event.track);
        }
      } else {
        remoteStreamsRef.current[socketListId] = stream;
      }

      const peerName = participantNamesRef.current[socketListId] || "Participant";

      setVideos((prev) => {
        const exists = prev.some((v) => v.socketId === socketListId);
        const updated = exists
          ? prev.map((v) =>
              v.socketId === socketListId
                ? { ...v, stream, name: peerName, iceState: pc.iceConnectionState }
                : v
            )
          : [
              ...prev,
              {
                socketId: socketListId,
                name: peerName,
                stream,
                iceState: pc.iceConnectionState,
                autoplay: true,
                playsinline: true,
              },
            ];
        videoRef.current = updated;
        return updated;
      });
    };

    const localStream = window.localStream || createFallbackStream();
    window.localStream = localStream;
    localStream.getTracks().forEach((track) => {
      pc.addTrack(track, localStream);
    });

    return pc;
  };

  const flushPendingCandidates = async (fromId, pc) => {
    const queued = pendingCandidatesRef.current[fromId] || [];
    pendingCandidatesRef.current[fromId] = [];
    for (const candidate of queued) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (e) {
        console.log("addIceCandidate error:", e);
      }
    }
  };

  const gotMessageFromServer = async (fromId, messageData) => {
    if (fromId === socketIdRef.current) return;
    let signal;
    try {
      signal = JSON.parse(messageData);
    } catch {
      return;
    }

    const pc = createPeerConnection(fromId);

    if (signal.sdp) {
      try {
        if (signal.sdp.type === "offer" && pc.signalingState !== "stable") {
          await pc.setLocalDescription({ type: "rollback" });
        }
        await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));
        await flushPendingCandidates(fromId, pc);
        if (signal.sdp.type === "offer") {
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socketRef.current?.emit(
            "signal",
            fromId,
            JSON.stringify({ sdp: pc.localDescription })
          );
        }
      } catch (e) {
        console.log("SDP handling error:", e);
      }
    }

    if (signal.ice) {
      if (pc.remoteDescription && pc.remoteDescription.type) {
        try {
          await pc.addIceCandidate(new RTCIceCandidate(signal.ice));
        } catch (e) {
          console.log("addIceCandidate error:", e);
        }
      } else {
        if (!pendingCandidatesRef.current[fromId]) {
          pendingCandidatesRef.current[fromId] = [];
        }
        pendingCandidatesRef.current[fromId].push(signal.ice);
      }
    }
  };

  const addMessage = (data, sender, socketIdSender) => {
    setMessages((prevMessages) => [
      ...prevMessages,
      { sender: sender || "Guest", data },
    ]);
    if (socketIdSender !== socketIdRef.current && !showModalRef.current) {
      setNewMessages((prevNewMessages) => prevNewMessages + 1);
    }
  };

  const connectToSocketServer = () => {
    if (socketRef.current) {
      socketRef.current.disconnect();
    }

    const socket = io(server_url, {
      transports: ["websocket", "polling"],
    });
    socketRef.current = socket;

    socket.on("signal", gotMessageFromServer);
    socket.on("chat-message", addMessage);

    socket.on("user-left", (id) => {
      if (connectionsRef.current[id]) {
        try {
          connectionsRef.current[id].close();
        } catch {}
        delete connectionsRef.current[id];
      }
      delete pendingCandidatesRef.current[id];
      delete remoteStreamsRef.current[id];

      setVideos((prev) => {
        const updated = prev.filter((item) => item.socketId !== id);
        videoRef.current = updated;
        return updated;
      });
    });

    socket.on("user-joined", async (joinedId, clients, names) => {
      if (names && typeof names === "object") {
        participantNamesRef.current = { ...participantNamesRef.current, ...names };
        setVideos((prev) => {
          const updated = prev.map((v) => ({
            ...v,
            name: names[v.socketId] || v.name || "Participant",
          }));
          videoRef.current = updated;
          return updated;
        });
      }

      clients.forEach((socketListId) => {
        if (socketListId === socketIdRef.current) return;
        createPeerConnection(socketListId);
      });

      if (joinedId === socketIdRef.current) {
        for (const peerId of Object.keys(connectionsRef.current)) {
          if (peerId === socketIdRef.current) continue;
          const pc = connectionsRef.current[peerId];
          try {
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            socket.emit(
              "signal",
              peerId,
              JSON.stringify({ sdp: pc.localDescription })
            );
          } catch (e) {
            console.log("createOffer error:", e);
          }
        }
      }
    });

    socket.on("connect", () => {
      setSocketConnected(true);
      socketIdRef.current = socket.id;
      socket.emit("join-call", normalizeRoomPath(), usernameRef.current);
    });

    socket.on("disconnect", () => {
      setSocketConnected(false);
    });
  };

  const handleVideo = async () => {
    const nextVideo = !video;
    const currentStream = window.localStream || createFallbackStream();
    const existingVideoTrack = currentStream.getVideoTracks()[0];

    if (!nextVideo) {
      if (existingVideoTrack && !existingVideoTrack._isDummy) {
        existingVideoTrack.stop();
        currentStream.removeTrack(existingVideoTrack);
        const dummy = black();
        currentStream.addTrack(dummy);
        await replaceTrackInPeers("video", dummy);
      } else if (existingVideoTrack) {
        existingVideoTrack.enabled = false;
      }
      setLocalPreview(currentStream);
      setVideo(false);
      return;
    }

    try {
      const camStream = await navigator.mediaDevices.getUserMedia({ video: true });
      const newVideoTrack = camStream.getVideoTracks()[0];
      if (existingVideoTrack) {
        existingVideoTrack.stop();
        currentStream.removeTrack(existingVideoTrack);
      }
      currentStream.addTrack(newVideoTrack);
      setLocalPreview(currentStream);
      await replaceTrackInPeers("video", newVideoTrack);
      setVideoAvailable(true);
      setVideo(true);
    } catch (e) {
      console.log("Camera enable error:", e);
      setVideo(false);
    }
  };

  const handleAudio = async () => {
    const nextAudio = !audio;
    const currentStream = window.localStream || createFallbackStream();
    const existingAudioTrack = currentStream.getAudioTracks()[0];

    if (existingAudioTrack && !existingAudioTrack._isDummy) {
      existingAudioTrack.enabled = nextAudio;
      setAudio(nextAudio);
      return;
    }

    if (!nextAudio) {
      setAudio(false);
      return;
    }

    try {
      const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const newAudioTrack = micStream.getAudioTracks()[0];
      if (existingAudioTrack) {
        existingAudioTrack.stop();
        currentStream.removeTrack(existingAudioTrack);
      }
      currentStream.addTrack(newAudioTrack);
      setLocalPreview(currentStream);
      await replaceTrackInPeers("audio", newAudioTrack);
      setAudioAvailable(true);
      setAudio(true);
    } catch (e) {
      console.log("Mic enable error:", e);
      setAudio(false);
    }
  };

  const stopScreenShare = async () => {
    const currentStream = window.localStream || createFallbackStream();
    const existingVideoTrack = currentStream.getVideoTracks()[0];
    if (existingVideoTrack) {
      existingVideoTrack.stop();
      currentStream.removeTrack(existingVideoTrack);
    }

    if (video) {
      try {
        const camStream = await navigator.mediaDevices.getUserMedia({ video: true });
        const camTrack = camStream.getVideoTracks()[0];
        currentStream.addTrack(camTrack);
        setLocalPreview(currentStream);
        await replaceTrackInPeers("video", camTrack);
        setScreen(false);
        return;
      } catch {}
    }

    const dummy = black();
    currentStream.addTrack(dummy);
    setLocalPreview(currentStream);
    await replaceTrackInPeers("video", dummy);
    setScreen(false);
  };

  const handleScreen = async () => {
    if (screen) {
      await stopScreenShare();
      return;
    }

    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      });
      const screenTrack = displayStream.getVideoTracks()[0];
      const currentStream = window.localStream || createFallbackStream();
      const existingVideoTrack = currentStream.getVideoTracks()[0];

      if (existingVideoTrack) {
        existingVideoTrack.stop();
        currentStream.removeTrack(existingVideoTrack);
      }
      currentStream.addTrack(screenTrack);
      setLocalPreview(currentStream);
      await replaceTrackInPeers("video", screenTrack);
      setScreen(true);

      screenTrack.onended = () => {
        stopScreenShare();
      };
    } catch (e) {
      console.log("Screen share error:", e);
      setScreen(false);
    }
  };

  const handleModel = () => {
    setModal((prev) => !prev);
  };

  const endedCall = () => {
    try {
      window.localStream?.getTracks().forEach((track) => track.stop());
    } catch (e) {
      console.log(e);
    }
    if (socketRef.current) {
      socketRef.current.disconnect();
    }
    routeTo("/home");
  };

  const sendMessage = (e) => {
    if (e) e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed || !socketRef.current) return;
    socketRef.current.emit("chat-message", trimmed, usernameRef.current);
    setMessage("");
  };

  const copyMeetingLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this meeting link:", window.location.href);
    }
  };

  const playRemoteVideo = (socketId) => {
    const el = remoteVideoElsRef.current[socketId];
    if (!el) return;
    const p = el.play?.();
    if (p && typeof p.then === "function") {
      p.then(() => {
        setAutoplayBlocked((prev) =>
          prev[socketId] ? { ...prev, [socketId]: false } : prev
        );
      }).catch(() => {
        setAutoplayBlocked((prev) => ({ ...prev, [socketId]: true }));
      });
    }
  };

  const retryPeerConnection = async (socketListId) => {
    const pc = connectionsRef.current[socketListId];
    if (!pc || !socketRef.current || !socketIdRef.current) return;
    try {
      if (typeof pc.restartIce === "function") {
        pc.restartIce();
      }
      const offer = await pc.createOffer({ iceRestart: true });
      await pc.setLocalDescription(offer);
      socketRef.current.emit(
        "signal",
        socketListId,
        JSON.stringify({ sdp: pc.localDescription })
      );
    } catch (e) {
      console.log("ICE restart error:", e);
    }
  };

  const connect = async () => {
    const cleanName = username.trim() || "Guest";
    usernameRef.current = cleanName;
    if (!username.trim()) {
      setUsername(cleanName);
    }

    if (iceServersPromiseRef.current) {
      await iceServersPromiseRef.current;
    }

    if (permissionsPromiseRef.current) {
      await permissionsPromiseRef.current;
    }

    if (
      !window.localStream ||
      window.localStream.getTracks().length === 0 ||
      window.localStream.getTracks().every((t) => t.readyState === "ended")
    ) {
      const { stream, gotVideo, gotAudio } = await acquireUserMedia(true, true);
      setVideoAvailable(gotVideo);
      setAudioAvailable(gotAudio);
      setVideo(gotVideo);
      setAudio(gotAudio);
      setLocalPreview(stream);
    }

    setAskForUsername(false);
    connectToSocketServer();
  };

  return (
    <div>
      {askForUsername === true ? (
        <div className={`pageShell ${styles.lobbyPage}`}>
          <nav className="navbar appNavbar">
            <div className="container">
              <a className="brandMark" href="/">
                <span className="brandIcon">CC</span>
                <span className="brandTextWrap">
                  <span className="brandTitle">
                    Campus<span>Connect</span>
                  </span>
                </span>
              </a>
              <button
                type="button"
                className="ccBtn ccBtnOutline"
                onClick={copyMeetingLink}
              >
                {copied ? <CheckIcon sx={{ fontSize: 17 }} /> : <ContentCopyIcon sx={{ fontSize: 17 }} />}
                {copied ? "Link Copied!" : "Copy Invite Link"}
              </button>
            </div>
          </nav>

          <div className={styles.lobbyMain}>
            <div className={styles.lobbyCard}>
              <div className={styles.lobbyFormSide}>
                <div className="ccBadge" style={{ width: "fit-content" }}>
                  <span className="ccBadgeDot"></span>
                  Room: {normalizeRoomPath()}
                </div>
                <h2 className={styles.lobbyTitle}>Ready to join?</h2>
                <p className={styles.lobbySubtitle}>
                  Check your camera & microphone, enter your display name, and jump in.
                  {!videoAvailable && !audioAvailable
                    ? " (Camera/mic unavailable — joining in view & chat mode.)"
                    : ""}
                </p>

                <div className={styles.lobbyControls}>
                  <TextField
                    fullWidth
                    id="lobby-username"
                    label="Your Name"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") connect();
                    }}
                    variant="outlined"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "12px",
                        fontFamily: "var(--cc-font)",
                        "&.Mui-focused fieldset": { borderColor: "#4f46e5" },
                      },
                      "& .MuiInputLabel-root.Mui-focused": { color: "#4f46e5" },
                    }}
                  />
                  <button
                    type="button"
                    className="ccBtn ccBtnPrimary ccBtnLg"
                    onClick={connect}
                  >
                    Join now
                  </button>
                </div>

                <img
                  className={styles.lobbyIllustration}
                  src="/user_edu_get_a_link_light_90698cd7b4ca04d3005c962a3756c42d.svg"
                  alt="Share link to invite participants"
                />
              </div>

              <div className={styles.lobbyVideoFrame}>
                <video
                  className={styles.vedioLobby}
                  ref={localVideoref}
                  autoPlay
                  playsInline
                  muted
                ></video>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className={styles.meetVideoContainer}>
          <div className={styles.callTopBar}>
            <div className={styles.callTopPill}>
              <span>
                Campus<span className={styles.callBrandAccent}>Connect</span>
              </span>
              <span style={{ color: "#94a3b8", fontWeight: 500 }}>
                · {normalizeRoomPath()}
              </span>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: socketConnected ? "#22c55e" : "#f59e0b",
                }}
                title={socketConnected ? "Connected" : "Connecting..."}
              />
            </div>

            <button
              type="button"
              className={styles.copyLinkBtn}
              onClick={copyMeetingLink}
            >
              {copied ? <CheckIcon sx={{ fontSize: 16 }} /> : <ContentCopyIcon sx={{ fontSize: 16 }} />}
              {copied ? "Copied!" : "Copy Invite Link"}
            </button>
          </div>

          {showModal ? (
            <div className={styles.chatRoom}>
              <div className={styles.chatHeader}>
                <h2 className={styles.chatHeaderTitle}>Meeting Chat</h2>
              </div>
              <div className={styles.chatContainer}>
                <div className={styles.chattingArea}>
                  {messages.length === 0 ? (
                    <p style={{ color: "#64748b", fontSize: "0.85rem", margin: 0 }}>
                      No messages yet. Say hello!
                    </p>
                  ) : (
                    messages.map((item, index) => (
                      <div key={index} className={styles.chatBubble}>
                        <p className={styles.chatBubbleSender}>{item.sender}</p>
                        <p className={styles.chatBubbleText}>{item.data}</p>
                      </div>
                    ))
                  )}
                </div>

                <form className={styles.chatArea} onSubmit={sendMessage}>
                  <TextField
                    fullWidth
                    size="small"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    id="meeting-chat-input"
                    label="Type a message..."
                    variant="outlined"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "10px",
                        "&.Mui-focused fieldset": { borderColor: "#4f46e5" },
                      },
                      "& .MuiInputLabel-root.Mui-focused": { color: "#4f46e5" },
                    }}
                  />
                  <button
                    type="submit"
                    className="ccBtn ccBtnPrimary"
                    style={{ padding: "0.52rem 0.95rem" }}
                  >
                    Send
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <></>
          )}

          <div className={styles.buttonContainer}>
            <IconButton className={styles.controlBtn} onClick={handleVideo}>
              {video === true ? <VideocamIcon /> : <VideocamOffIcon />}
            </IconButton>

            <IconButton className={styles.controlBtn} onClick={handleAudio}>
              {audio === true ? <MicIcon /> : <MicOffIcon />}
            </IconButton>

            {screenAvailable === true ? (
              <IconButton className={styles.controlBtn} onClick={handleScreen}>
                {screen === true ? <StopScreenShareIcon /> : <ScreenShareIcon />}
              </IconButton>
            ) : (
              <></>
            )}

            <Badge badgeContent={newMessages} max={999} color="warning">
              <IconButton className={styles.controlBtn} onClick={handleModel}>
                <ChatIcon />
              </IconButton>
            </Badge>

            <IconButton className={styles.endCallBtn} onClick={endedCall}>
              <CallEndIcon />
            </IconButton>
          </div>

          <video
            className={styles.meetUserContainer}
            ref={localVideoref}
            autoPlay
            playsInline
            muted
          ></video>

          <div
            className={`${styles.conferenceView} ${
              showModal ? styles.conferenceViewWithChat : ""
            }`}
          >
            {videos.length === 0 ? (
              <div className={styles.waitingCard}>
                <h3 className={styles.waitingTitle}>Waiting for others to join…</h3>
                <p className={styles.waitingSubtitle}>
                  Share this room link with your second device so they join the exact same room.
                </p>
                <button
                  type="button"
                  className="ccBtn ccBtnPrimary"
                  onClick={copyMeetingLink}
                >
                  {copied ? "Link Copied!" : "Copy Invite Link"}
                </button>
              </div>
            ) : (
              videos.map((remoteVideo) => (
                <div key={remoteVideo.socketId} className={styles.remoteTile}>
                  <video
                    className={styles.remoteVideo}
                    data-socket={remoteVideo.socketId}
                    ref={(ref) => {
                      if (ref) {
                        remoteVideoElsRef.current[remoteVideo.socketId] = ref;
                        if (remoteVideo.stream && ref.srcObject !== remoteVideo.stream) {
                          ref.srcObject = remoteVideo.stream;
                          playRemoteVideo(remoteVideo.socketId);
                        }
                      } else {
                        delete remoteVideoElsRef.current[remoteVideo.socketId];
                      }
                    }}
                    onLoadedMetadata={() => playRemoteVideo(remoteVideo.socketId)}
                    onClick={() => playRemoteVideo(remoteVideo.socketId)}
                    autoPlay
                    playsInline
                  ></video>
                  {autoplayBlocked[remoteVideo.socketId] ? (
                    <button
                      type="button"
                      className={styles.tapToPlayOverlay}
                      onClick={() => playRemoteVideo(remoteVideo.socketId)}
                    >
                      Tap to enable Audio & Video
                    </button>
                  ) : null}
                  {remoteVideo.iceState === "failed" ||
                  remoteVideo.iceState === "disconnected" ? (
                    <button
                      type="button"
                      className={styles.retryConnBtn}
                      onClick={() => retryPeerConnection(remoteVideo.socketId)}
                    >
                      Reconnect
                    </button>
                  ) : null}
                  <span className={styles.participantTag}>
                    {remoteVideo.name || remoteVideo.socketId}
                    {remoteVideo.iceState &&
                    remoteVideo.iceState !== "connected" &&
                    remoteVideo.iceState !== "completed"
                      ? ` · ${remoteVideo.iceState}`
                      : ""}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
