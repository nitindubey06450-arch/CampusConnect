import * as React from "react";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import "../App.css";

const brandTheme = createTheme({
  palette: {
    primary: {
      main: "#4f46e5",
    },
    secondary: {
      main: "#f97316",
    },
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  },
  shape: {
    borderRadius: 12,
  },
});

export default function Authentication() {
  const [username, setUsername] = React.useState("");
  const [formState, setFormState] = React.useState(0); // 0 = sign in, 1 = sign up
  const [password, setPassword] = React.useState("");
  const [name, setName] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [error, setError] = React.useState("");
  const [open, setOpen] = React.useState(false);

  const { handleRegister, handleLogin } = React.useContext(AuthContext);
  const navigate = useNavigate();

  const handleAuth = async (e) => {
    if (e) e.preventDefault();
    setError("");
    try {
      if (formState === 0) {
        const result = await handleLogin(username, password);
        setMessage(result);
        setOpen(true);
      } else {
        const result = await handleRegister(name, username, password);
        setMessage(result);
        setOpen(true);
        setError("");
        setFormState(0);
        setPassword("");
      }
    } catch (err) {
      const errMsg =
        err?.response?.data?.message || "Something went wrong. Please try again.";
      setError(errMsg);
    }
  };

  return (
    <ThemeProvider theme={brandTheme}>
      <div className="pageShell">
        <nav className="navbar appNavbar">
          <div className="container">
            <a
              className="brandMark"
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate("/");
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
              onClick={() => navigate("/")}
            >
              Back to Home
            </button>
          </div>
        </nav>

        <div className="authContainer">
          <div className="authCard">
            <div className="authBrandPanel">
              <div style={{ position: "relative", zIndex: 1 }}>
                <span
                  style={{
                    display: "inline-block",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    color: "#fed7aa",
                    background: "rgba(249, 115, 22, 0.18)",
                    padding: "0.35rem 0.75rem",
                    borderRadius: "999px",
                    marginBottom: "1.1rem",
                  }}
                >
                  CampusConnect by Nitin
                </span>

                <h2
                  style={{
                    fontSize: "clamp(1.65rem, 2.8vw, 2.2rem)",
                    fontWeight: 800,
                    lineHeight: 1.2,
                    letterSpacing: "-0.025em",
                    marginBottom: "0.8rem",
                  }}
                >
                  Connect with your
                  <br />
                  <span style={{ color: "#fb923c" }}>Loved Ones</span>
                </h2>

                <p
                  style={{
                    color: "#cbd5e1",
                    fontSize: "0.96rem",
                    lineHeight: 1.6,
                    marginBottom: "1.5rem",
                  }}
                >
                  Alone we can do little; together we can achieve a lot.
                </p>

                <div className="d-flex flex-column gap-2" style={{ fontSize: "0.9rem", color: "#e2e8f0" }}>
                  <div className="d-flex align-items-center gap-2">
                    <CheckCircleOutlineIcon sx={{ fontSize: 18, color: "#fb923c" }} />
                    Peer-to-peer HD video & voice calls
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <CheckCircleOutlineIcon sx={{ fontSize: 18, color: "#fb923c" }} />
                    Screen sharing & live meeting chat
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <CheckCircleOutlineIcon sx={{ fontSize: 18, color: "#fb923c" }} />
                    Saved meeting history on your account
                  </div>
                </div>
              </div>

              <div
                style={{
                  position: "relative",
                  zIndex: 1,
                  marginTop: "1.75rem",
                  background: "rgba(255, 255, 255, 0.94)",
                  borderRadius: "16px",
                  padding: "0.85rem",
                  textAlign: "center",
                }}
              >
                <img
                  src="/undraw_group-video_k4jx.svg"
                  alt="Group video call"
                  style={{ width: "100%", maxHeight: "170px", objectFit: "contain" }}
                />
              </div>
            </div>

            <div className="authFormPanel">
              <div className="text-center mb-4">
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 14,
                    background: "var(--cc-primary-soft)",
                    color: "var(--cc-primary)",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: "0.75rem",
                  }}
                >
                  <LockOutlinedIcon />
                </div>
                <h3 style={{ fontWeight: 800, letterSpacing: "-0.02em", margin: 0 }}>
                  {formState === 0 ? "Welcome back" : "Create your account"}
                </h3>
                <p style={{ color: "var(--cc-muted)", fontSize: "0.92rem", margin: "0.3rem 0 0" }}>
                  {formState === 0
                    ? "Sign in to start or join a CampusConnect meeting"
                    : "Get started with CampusConnect by Nitin"}
                </p>
              </div>

              <div className="authTabs">
                <button
                  type="button"
                  className={`authTab ${formState === 0 ? "authTabActive" : ""}`}
                  onClick={() => {
                    setFormState(0);
                    setError("");
                  }}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  className={`authTab ${formState === 1 ? "authTabActive" : ""}`}
                  onClick={() => {
                    setFormState(1);
                    setError("");
                  }}
                >
                  Sign Up
                </button>
              </div>

              <form onSubmit={handleAuth}>
                {formState === 1 && (
                  <TextField
                    margin="normal"
                    required
                    fullWidth
                    id="full-name"
                    label="Full Name"
                    name="fullname"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                )}

                <TextField
                  margin="normal"
                  required
                  fullWidth
                  id="username"
                  label="Username"
                  name="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />

                <TextField
                  margin="normal"
                  required
                  fullWidth
                  id="password"
                  label="Password"
                  name="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />

                {error && (
                  <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
                    {error}
                  </Alert>
                )}

                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  size="large"
                  sx={{
                    mt: 3,
                    py: 1.3,
                    fontWeight: 700,
                    textTransform: "none",
                    fontSize: "0.98rem",
                    boxShadow: "0 8px 20px rgba(79, 70, 229, 0.25)",
                  }}
                >
                  {formState === 0 ? "Sign In" : "Create Account"}
                </Button>
              </form>
            </div>
          </div>
        </div>

        <Snackbar
          open={open}
          autoHideDuration={4000}
          onClose={() => setOpen(false)}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert severity="success" onClose={() => setOpen(false)} variant="filled">
            {message}
          </Alert>
        </Snackbar>
      </div>
    </ThemeProvider>
  );
}
