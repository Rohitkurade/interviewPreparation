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

const Register = () => {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/register", {
        name,
        email,
        password,
      });

      // Register API currently returns user but not token,
      // so redirect to login after successful registration.
      if (response.status === 201) {
        navigate("/login");
      }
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
              Start preparing with confidence.
            </Typography>

            <Typography component="p">
              Create your account and turn every interview session into useful
              progress.
            </Typography>

            <div className="login-feature-list">
              <div className="login-feature-item">
                <span className="login-feature-dot" />
                <span>Tailored questions for Frontend, Backend, Java &amp; C++</span>
              </div>
              <div className="login-feature-item">
                <span className="login-feature-dot" />
                <span>Skill analytics &amp; score progression charts</span>
              </div>
              <div className="login-feature-item">
                <span className="login-feature-dot" />
                <span>Targeted study plans built from your weak spots</span>
              </div>
            </div>
          </div>
        </div>

        <div className="login-form">
          <Typography component="h2">Create account</Typography>

          <Typography component="p">
            Join Intervexa and start your interview practice.
          </Typography>

          <Box component="form" onSubmit={handleRegister}>
            <TextField
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              fullWidth
            />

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
              {loading ? "Creating account..." : "Create account"}
            </Button>

            <Typography
              component="p"
              sx={{
                textAlign: "center",
                marginTop: "10px",
                color: "text.secondary",
              }}
            >
              Already have an account?{" "}
              <Box
                component="span"
                className="auth-switch-link"
                onClick={() => navigate("/login")}
              >
                Sign in
              </Box>
            </Typography>
          </Box>
        </div>
      </section>
    </main>
  );
};

export default Register;
