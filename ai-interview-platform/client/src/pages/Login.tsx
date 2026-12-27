import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  TextField,
  Button,
  Typography,
  Box,
  IconButton,
  InputAdornment,
} from "@mui/material";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import VisibilityOffRoundedIcon from "@mui/icons-material/VisibilityOffRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      const { token, user } = response.data;

      login(token, user);

      navigate("/dashboard");
    } catch (error: any) {
      if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError("Unable to connect to the server");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-layout">
        <div className="login-intro">
          <div className="brand-mark">
            <span className="brand-icon">
              <AutoAwesomeRoundedIcon sx={{ fontSize: 18 }} />
            </span>
            <span>Intervexa</span>
          </div>

          <div>
            <span className="login-badge">AI-powered practice</span>
            <Typography component="h1">
              Build confidence before the interview.
            </Typography>
            <Typography component="p">
              Practice realistic questions, sharpen your answers, and turn every
              session into measurable momentum.
            </Typography>

            <div className="login-feature-list">
              <div className="login-feature-item">
                <span className="login-feature-dot" />
                <span>Role-specific AI mock interviews</span>
              </div>
              <div className="login-feature-item">
                <span className="login-feature-dot" />
                <span>Instant technical &amp; communication rubrics</span>
              </div>
              <div className="login-feature-item">
                <span className="login-feature-dot" />
                <span>Resume-to-job match &amp; personalized study plans</span>
              </div>
            </div>
          </div>
        </div>

        <div className="login-form">
          <Typography component="h2">Welcome back</Typography>
          <Typography component="p">
            Sign in to Intervexa to continue your interview practice.
          </Typography>

          <Box component="form" onSubmit={handleLogin}>
            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              fullWidth
            />
            <TextField
              label="Password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              fullWidth
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        onClick={() => setShowPassword((prev) => !prev)}
                        edge="end"
                        size="small"
                      >
                        {showPassword ? (
                          <VisibilityOffRoundedIcon fontSize="small" />
                        ) : (
                          <VisibilityRoundedIcon fontSize="small" />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            {error && (
              <Typography className="error-message">{error}</Typography>
            )}

            <Button
              type="submit"
              variant="contained"
              size="large"
              className="gradient-cta-btn"
              endIcon={!loading && <ArrowForwardRoundedIcon />}
              disabled={loading}
              fullWidth
              sx={{ py: 1.4 }}
            >
              {loading ? "Logging in..." : "Enter workspace"}
            </Button>

            <Typography
              component="p"
              sx={{
                textAlign: "center",
                marginTop: "10px",
                color: "text.secondary",
              }}
            >
              Don&apos;t have an account?{" "}
              <Box
                component="span"
                className="auth-switch-link"
                onClick={() => navigate("/register")}
              >
                Create one
              </Box>
            </Typography>
          </Box>
        </div>
      </section>
    </main>
  );
};

export default Login;
