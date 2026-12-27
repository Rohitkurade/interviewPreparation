import { useEffect, useState } from "react";
import {
  Container,
  Typography,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Chip,
} from "@mui/material";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const CreateInterview = () => {
  const [role, setRole] = useState("FRONTEND");
  const [level, setLevel] = useState("INTERN");
  const [totalQuestions, setTotalQuestions] = useState(5);
  const [interviewType, setInterviewType] = useState("TECHNICAL");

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
      localStorage.setItem(`interview_type_${interviewId}`, interviewType);

      navigate(`/interview/${interviewId}`, {
        state: { interviewType },
      });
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
          Choose your target role, experience level, session length, and
          interview type—we&apos;ll prepare tailored AI questions for you.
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
          <FormControl fullWidth>
            <InputLabel id="target-role-label">Target Role</InputLabel>
            <Select
              labelId="target-role-label"
              value={role}
              label="Target Role"
              onChange={(e) => setRole(e.target.value)}
            >
              <MenuItem value="FRONTEND">Frontend Developer</MenuItem>
              <MenuItem value="BACKEND">Backend Developer</MenuItem>
              <MenuItem value="FULLSTACK">Full Stack Developer</MenuItem>
              <MenuItem value="JAVA">Java Developer</MenuItem>
              <MenuItem value="CPP">C++ Developer</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel id="experience-level-label">
              Experience Level
            </InputLabel>
            <Select
              labelId="experience-level-label"
              value={level}
              label="Experience Level"
              onChange={(e) => setLevel(e.target.value)}
            >
              <MenuItem value="INTERN">Intern</MenuItem>
              <MenuItem value="FRESHER">Fresher</MenuItem>
              <MenuItem value="JUNIOR">Junior</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel id="session-length-label">Session Length</InputLabel>
            <Select
              labelId="session-length-label"
              value={totalQuestions}
              label="Session Length"
              onChange={(e) => setTotalQuestions(Number(e.target.value))}
            >
              <MenuItem value={5}>5 Questions</MenuItem>
              <MenuItem value={10}>10 Questions</MenuItem>
              <MenuItem value={15}>15 Questions</MenuItem>
              <MenuItem value={20}>20 Questions</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel id="interview-type-label">
              Type of Interview
            </InputLabel>
            <Select
              labelId="interview-type-label"
              value={interviewType}
              label="Type of Interview"
              onChange={(e) => setInterviewType(e.target.value)}
            >
              <MenuItem value="MCQ">MCQ Based</MenuItem>
              <MenuItem value="TECHNICAL">Technical Interview</MenuItem>
              <MenuItem value="HR">HR Interview</MenuItem>
            </Select>
          </FormControl>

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
