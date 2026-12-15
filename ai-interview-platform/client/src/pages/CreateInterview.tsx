import { useEffect, useState } from "react";
import {
  Container,
  Typography,
  Box,
  Button,
  Chip,
} from "@mui/material";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const ROLE_OPTIONS = [
  { value: "FRONTEND", label: "Frontend", sub: "React, UI & Web" },
  { value: "BACKEND", label: "Backend", sub: "APIs & Databases" },
  { value: "FULLSTACK", label: "Full Stack", sub: "End-to-End Systems" },
  { value: "JAVA", label: "Java", sub: "JVM & Spring" },
  { value: "CPP", label: "C++", sub: "Systems & DSA" },
];

const LEVEL_OPTIONS = [
  { value: "INTERN", label: "Intern", sub: "Foundational concepts" },
  { value: "FRESHER", label: "Fresher", sub: "Entry-level readiness" },
  { value: "JUNIOR", label: "Junior", sub: "1–3 yrs experience" },
];

const QUESTION_COUNTS = [
  { value: 5, label: "5 Questions", sub: "~10 min quick sprint" },
  { value: 10, label: "10 Questions", sub: "~20 min standard" },
  { value: 15, label: "15 Questions", sub: "~30 min deep dive" },
  { value: 20, label: "20 Questions", sub: "~40 min full mock" },
];

const CreateInterview = () => {
  const [role, setRole] = useState("FRONTEND");
  const [level, setLevel] = useState("INTERN");
  const [totalQuestions, setTotalQuestions] = useState(5);

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { token } = useAuth();
  const [matchResultId, setMatchResultId] = useState<number | null>(null);

  useEffect(() => {
    const fetchLatestMatch = async () => {
      try {
        const response = await api.get("/matches/latest", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setMatchResultId(response.data.matchResult.id);
      } catch (error) {
        // No match result is okay.
        // The user can still create a normal interview.
        console.log("No personalized match available.");
        setMatchResultId(null);
      }
    };

    if (token) {
      fetchLatestMatch();
    }
  }, [token]);

  const handleCreateInterview = async () => {
    try {
      setLoading(true);

      const response = await api.post(
        "/interviews",
        {
          role,
          level,
          totalQuestions,
          matchResultId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const interviewId = response.data.interview.id;

      navigate(`/interview/${interviewId}`);
    } catch (error) {
      console.error(error);
      alert("Failed to create interview.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" className="page-shell">
      <Box className="form-shell">
        <Typography className="eyebrow">Set your challenge</Typography>
        <Typography className="page-title">Create a new interview</Typography>
        <Typography className="page-subtitle">
          Choose your target role, experience level, and session length—we&apos;ll
          prepare tailored AI questions for you.
        </Typography>

        {matchResultId && (
          <Box sx={{ mt: 2 }}>
            <Chip
              icon={<AutoAwesomeRoundedIcon sx={{ fontSize: 16 }} />}
              label="Personalized using your latest Resume & Job Match"
              sx={{
                backgroundColor: "var(--accent-soft)",
                color: "var(--accent)",
                fontWeight: 700,
              }}
            />
          </Box>
        )}

        <Box className="surface surface-pad form-card form-stack">
          <Box>
            <Typography className="selector-group-label">Target Role</Typography>
            <Box className="option-grid">
              {ROLE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`option-pill-card ${
                    role === option.value ? "selected" : ""
                  }`}
                  onClick={() => setRole(option.value)}
                >
                  <span className="option-pill-title">{option.label}</span>
                  <span className="option-pill-sub">{option.sub}</span>
                </button>
              ))}
            </Box>
          </Box>

          <Box>
            <Typography className="selector-group-label">
              Experience Level
            </Typography>
            <Box className="option-grid">
              {LEVEL_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`option-pill-card ${
                    level === option.value ? "selected" : ""
                  }`}
                  onClick={() => setLevel(option.value)}
                >
                  <span className="option-pill-title">{option.label}</span>
                  <span className="option-pill-sub">{option.sub}</span>
                </button>
              ))}
            </Box>
          </Box>

          <Box>
            <Typography className="selector-group-label">
              Session Length
            </Typography>
            <Box className="option-grid">
              {QUESTION_COUNTS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`option-pill-card ${
                    totalQuestions === option.value ? "selected" : ""
                  }`}
                  onClick={() => setTotalQuestions(option.value)}
                >
                  <span className="option-pill-title">{option.label}</span>
                  <span className="option-pill-sub">{option.sub}</span>
                </button>
              ))}
            </Box>
          </Box>

          <Box className="form-actions">
            <Button
              variant="outlined"
              startIcon={<ArrowBackRoundedIcon />}
              onClick={() => navigate("/dashboard")}
            >
              Back to Dashboard
            </Button>

            <Button
              variant="contained"
              size="large"
              className="gradient-cta-btn"
              endIcon={!loading && <PlayArrowRoundedIcon />}
              disabled={loading}
              onClick={handleCreateInterview}
            >
              {loading ? "Creating Interview..." : "Start Interview"}
            </Button>
          </Box>
        </Box>
      </Box>
    </Container>
  );
};

export default CreateInterview;
