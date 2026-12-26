import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import HomeIcon from "@mui/icons-material/Home";
import VideocamIcon from "@mui/icons-material/Videocam";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import "../App.css";

export default function HistoryComponent() {
  const { getHistoryOfUser } = useContext(AuthContext);
  const [meetings, setMeetings] = useState([]);
  const routeTo = useNavigate();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const history = await getHistoryOfUser();
        setMeetings(Array.isArray(history) ? history : []);
      } catch (e) {
        console.log(e);
      }
    };
    fetchHistory();
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  return (
    <div className="pageShell">
      <nav className="navbar appNavbar">
        <div className="container">
          <a
            className="brandMark"
            href="/home"
            onClick={(e) => {
              e.preventDefault();
              routeTo("/home");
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
            type="button"
            className="ccBtn ccBtnOutline"
            onClick={() => routeTo("/home")}
          >
            <HomeIcon sx={{ fontSize: 18, color: "#4f46e5" }} />
            Back to Home
          </button>
        </div>
      </nav>

      <main className="container py-5">
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
          <div>
            <div className="ccBadge mb-2">
              <span className="ccBadgeDot"></span>
              Activity
            </div>
            <h1
              style={{
                fontWeight: 800,
                fontSize: "clamp(1.6rem, 2.8vw, 2.15rem)",
                letterSpacing: "-0.03em",
                margin: 0,
              }}
            >
              Meeting History
            </h1>
            <p style={{ color: "var(--cc-muted)", margin: "0.25rem 0 0" }}>
              Quickly rejoin any meeting you previously visited.
            </p>
          </div>
          <span
            style={{
              fontSize: "0.85rem",
              fontWeight: 700,
              color: "var(--cc-text-secondary)",
              background: "var(--cc-surface)",
              border: "1px solid var(--cc-border)",
              borderRadius: "999px",
              padding: "0.35rem 0.9rem",
            }}
          >
            {meetings.length} {meetings.length === 1 ? "meeting" : "meetings"}
          </span>
        </div>

        {meetings.length === 0 ? (
          <div className="surfaceCard text-center py-5">
            <img
              src="/undraw_group-hangout_o22u.svg"
              alt="No meetings yet"
              style={{ maxWidth: 220, width: "100%", marginBottom: "1.25rem" }}
            />
            <h4 style={{ fontWeight: 700, marginBottom: "0.4rem" }}>
              No meeting history yet
            </h4>
            <p style={{ color: "var(--cc-muted)", marginBottom: "1.25rem" }}>
              Join or create a meeting from the dashboard and it will appear here.
            </p>
            <button
              type="button"
              className="ccBtn ccBtnPrimary"
              onClick={() => routeTo("/home")}
            >
              Start a Meeting
            </button>
          </div>
        ) : (
          <div className="historyGrid">
            {meetings.map((item, i) => (
              <div key={item._id || i} className="historyCard">
                <div
                  style={{
                    background: "var(--cc-primary-soft)",
                    padding: "1.25rem",
                    textAlign: "center",
                    borderBottom: "1px solid var(--cc-border)",
                  }}
                >
                  <img
                    src="/undraw_group-hangout_o22u.svg"
                    alt="Meeting illustration"
                    style={{ maxHeight: 130, width: "100%", objectFit: "contain" }}
                  />
                </div>
                <div style={{ padding: "1.15rem" }}>
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <span
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: "50%",
                        background: "linear-gradient(135deg, #4f46e5, #f97316)",
                        color: "#fff",
                        fontWeight: 700,
                        fontSize: "0.85rem",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        textTransform: "uppercase",
                      }}
                    >
                      {item.user_id ? item.user_id.charAt(0) : "U"}
                    </span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--cc-dark)" }}>
                        {item.meetingCode}
                      </div>
                      <div style={{ fontSize: "0.78rem", color: "var(--cc-muted)" }}>
                        Hosted by {item.user_id}
                      </div>
                    </div>
                  </div>

                  <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                    <span
                      className="d-inline-flex align-items-center gap-1"
                      style={{ fontSize: "0.8rem", color: "var(--cc-muted)", fontWeight: 600 }}
                    >
                      <CalendarTodayIcon sx={{ fontSize: 14 }} />
                      {formatDate(item.date)}
                    </span>
                    <button
                      type="button"
                      className="ccBtn ccBtnPrimary"
                      style={{ padding: "0.4rem 0.85rem", fontSize: "0.82rem" }}
                      onClick={() => routeTo(`/${item.meetingCode}`)}
                    >
                      <VideocamIcon sx={{ fontSize: 16 }} />
                      Rejoin
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
