import React from "react";
import "../App.css";
import { useNavigate } from "react-router-dom";
import VideocamIcon from "@mui/icons-material/Videocam";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import BoltIcon from "@mui/icons-material/Bolt";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="pageShell">
      <nav className="navbar navbar-expand-lg appNavbar">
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
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#ccLandingNav"
            aria-controls="ccLandingNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="ccLandingNav">
            <div className="ms-auto d-flex flex-column flex-lg-row gap-2 pt-3 pt-lg-0">
              <button
                type="button"
                className="ccBtn ccBtnGhost"
                onClick={() => navigate("/3heu3Joinasguest")}
              >
                Join as Guest
              </button>
              <button
                type="button"
                className="ccBtn ccBtnOutline"
                onClick={() => navigate("/auth")}
              >
                Login
              </button>
              <button
                type="button"
                className="ccBtn ccBtnPrimary"
                onClick={() => navigate("/auth")}
              >
                Sign up
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="container flex-grow-1 d-flex align-items-center py-5">
        <div className="row align-items-center g-5 w-100 mx-0">
          <div className="col-12 col-lg-6 px-0 px-lg-2">
            <div className="ccBadge">
              <span className="ccBadgeDot"></span>
              Seamless Video Conferencing
            </div>

            <h1 className="heroTitle">
              <span className="heroTitleHighlight">Connect</span> with your
              <br />
              Loved Ones
            </h1>

            <p className="heroSubtitle">
              Cover a distance by CampusConnect video call — crystal-clear rooms,
              instant links, and real-time chat in one simple workspace.
            </p>

            <div className="d-flex flex-wrap gap-3 mb-4">
              <button
                type="button"
                className="ccBtn ccBtnPrimary ccBtnLg"
                onClick={() => navigate("/auth")}
              >
                Get Started
              </button>
              <button
                type="button"
                className="ccBtn ccBtnOutline ccBtnLg"
                onClick={() => navigate("/3heu3Joinasguest")}
              >
                Join as Guest
              </button>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <span className="featureChip">
                <VideocamIcon sx={{ fontSize: 17, color: "#4f46e5" }} />
                HD Video & Audio
              </span>
              <span className="featureChip">
                <ChatBubbleOutlineIcon sx={{ fontSize: 16, color: "#f97316" }} />
                Live Room Chat
              </span>
              <span className="featureChip">
                <BoltIcon sx={{ fontSize: 17, color: "#4f46e5" }} />
                Instant Rooms
              </span>
            </div>
          </div>

          <div className="col-12 col-lg-6 px-0 px-lg-2">
            <div className="heroShowcaseCard">
              <div className="heroShowcaseHeader">
                <div className="windowDots">
                  <span style={{ background: "#f87171" }}></span>
                  <span style={{ background: "#fbbf24" }}></span>
                  <span style={{ background: "#34d399" }}></span>
                </div>
                <span
                  style={{
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    color: "#64748b",
                  }}
                >
                  Live Room Preview
                </span>
              </div>

              <div className="showcaseBrandCard mb-3">
                <h2 className="showcaseWordmark">
                  Campus<span>Connect</span>
                </h2>
                <p className="showcaseTag">by Nitin</p>
              </div>

              <div className="row g-3">
                <div className="col-6">
                  <div className="illustrationTile">
                    <img
                      src="/undraw_online-meetings_zutp.svg"
                      alt="Online meetings"
                    />
                  </div>
                </div>
                <div className="col-6">
                  <div className="illustrationTile">
                    <img
                      src="/undraw_in-the-zone_07y7.svg"
                      alt="Focused collaboration"
                    />
                  </div>
                </div>
                <div className="col-12">
                  <div className="illustrationTile">
                    <img
                      src="/undraw_listening-to-podcasts_j0hm.svg"
                      alt="Stay connected anywhere"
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
