import React, { useState, useContext } from "react";
import withAuth from "../utils/withAuth.jsx";
import { useNavigate } from "react-router-dom";
import HistoryIcon from "@mui/icons-material/History";
import LogoutIcon from "@mui/icons-material/Logout";
import VideoCallIcon from "@mui/icons-material/VideoCall";
import TextField from "@mui/material/TextField";
import { AuthContext } from "../contexts/AuthContext.jsx";
import "../App.css";

function HomeComponent() {
  const navigate = useNavigate();
  const [meetingCode, setMeetingCode] = useState("");
  const { addToUserHistory } = useContext(AuthContext);

  const handleJoinMeeting = async (e) => {
    if (e) e.preventDefault();
    const trimmed = meetingCode.trim();
    if (!trimmed) return;
    await addToUserHistory(trimmed);
    navigate(`/${trimmed}`);
  };

  return (
    <div className="pageShell">
      <nav className="navbar navbar-expand-lg appNavbar">
        <div className="container">
          <a
            className="brandMark"
            href="/home"
            onClick={(e) => {
              e.preventDefault();
              navigate("/home");
            }}
          >
            <span className="brandIcon">CC</span>
            <span className="brandTextWrap">
              <span className="brandTitle">
                Campus<span>Connect</span>
              </span>
            </span>
          </a>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#ccHomeNav"
            aria-controls="ccHomeNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="ccHomeNav">
            <div className="ms-auto d-flex flex-column flex-lg-row gap-2 pt-3 pt-lg-0">
              <button
                type="button"
                className="ccBtn ccBtnOutline"
                onClick={() => navigate("/history")}
              >
                <HistoryIcon sx={{ fontSize: 18, color: "#4f46e5" }} />
                History
              </button>
              <button
                type="button"
                className="ccBtn ccBtnDangerOutline"
                onClick={() => {
                  localStorage.removeItem("token");
                  navigate("/auth");
                }}
              >
                <LogoutIcon sx={{ fontSize: 18 }} />
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="container flex-grow-1 d-flex align-items-center py-5">
        <div className="row align-items-center g-5 w-100 mx-0">
          <div className="col-12 col-lg-6 px-0 px-lg-2">
            <div className="surfaceCard">
              <div className="ccBadge mb-3">
                <span className="ccBadgeDot"></span>
                Dashboard
              </div>

              <h1
                style={{
                  fontSize: "clamp(1.85rem, 3.2vw, 2.55rem)",
                  fontWeight: 800,
                  letterSpacing: "-0.03em",
                  lineHeight: 1.15,
                  color: "var(--cc-dark)",
                  marginBottom: "0.75rem",
                }}
              >
                Start or Join a{" "}
                <span style={{ color: "var(--cc-accent)" }}>Meeting</span>
              </h1>

              <p
                style={{
                  color: "var(--cc-text-secondary)",
                  fontSize: "1rem",
                  lineHeight: 1.6,
                  marginBottom: "1.75rem",
                }}
              >
                Providing quality video calls just like quality education.
                Enter a meeting code below to join instantly.
              </p>

              <form onSubmit={handleJoinMeeting} className="d-flex flex-column flex-sm-row gap-2">
                <TextField
                  fullWidth
                  value={meetingCode}
                  onChange={(e) => setMeetingCode(e.target.value)}
                  id="meeting-code-input"
                  label="Meeting Code"
                  placeholder="e.g. team-sync-101"
                  variant="outlined"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "12px",
                      fontFamily: "var(--cc-font)",
                      "&.Mui-focused fieldset": {
                        borderColor: "#4f46e5",
                      },
                    },
                    "& .MuiInputLabel-root.Mui-focused": {
                      color: "#4f46e5",
                    },
                  }}
                />
                <button
                  type="submit"
                  className="ccBtn ccBtnPrimary ccBtnLg"
                  disabled={!meetingCode.trim()}
                  style={{ opacity: meetingCode.trim() ? 1 : 0.6 }}
                >
                  <VideoCallIcon sx={{ fontSize: 22 }} />
                  Join
                </button>
              </form>

              <p
                style={{
                  marginTop: "1rem",
                  marginBottom: 0,
                  fontSize: "0.84rem",
                  color: "var(--cc-muted)",
                }}
              >
                Your joined meetings are saved automatically in{" "}
                <span
                  style={{
                    color: "var(--cc-primary)",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                  onClick={() => navigate("/history")}
                >
                  History
                </span>
                .
              </p>
            </div>
          </div>

          <div className="col-12 col-lg-6 px-0 px-lg-2">
            <div className="heroShowcaseCard">
              <div className="row g-3">
                <div className="col-6">
                  <div className="illustrationTile">
                    <img
                      src="/undraw_group-video_k4jx.svg"
                      alt="Group video conferencing"
                    />
                  </div>
                </div>
                <div className="col-6">
                  <div className="illustrationTile">
                    <img
                      src="/undraw_video-call_i5de.svg"
                      alt="Direct video call"
                    />
                  </div>
                </div>
                <div className="col-12">
                  <div className="illustrationTile">
                    <img
                      src="/undraw_group-hangout_o22u.svg"
                      alt="Collaborate with friends and teammates"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

const ProtectedHome = withAuth(HomeComponent);

export default ProtectedHome;
