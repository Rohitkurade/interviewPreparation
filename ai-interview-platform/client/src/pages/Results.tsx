import { useEffect, useState } from "react";
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Button,
} from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import TipsAndUpdatesRoundedIcon from "@mui/icons-material/TipsAndUpdatesRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import CodeRoundedIcon from "@mui/icons-material/CodeRounded";
import ForumRoundedIcon from "@mui/icons-material/ForumRounded";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

interface SkillScore {
  id: number;
  skill: string;
  score: number;
}

interface Evaluation {
  overallScore: number;
  technicalScore: number;
  communicationScore: number;
  strengths: string;
  weaknesses: string;
  suggestions: string;
  skillScores: SkillScore[];
}

const Results = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await api.get(`/interviews/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setEvaluation(response.data.interview.evaluation);
      } catch (error) {
        console.error(error);
        setError("Failed to load interview results.");
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [id, token]);

  if (loading) {
    return (
      <Container>
        <Box
          sx={{
            minHeight: "75vh",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            gap: 2,
          }}
        >
          <CircularProgress />
          <Typography color="text.secondary">
            Loading evaluation debrief...
          </Typography>
        </Box>
      </Container>
    );
  }

  if (error || !evaluation) {
    return (
      <Container>
        <Box
          sx={{
            minHeight: "75vh",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Typography color="error">
            {error || "Evaluation not found."}
          </Typography>

          <Button
            variant="contained"
            onClick={() => navigate("/dashboard")}
          >
            Back to Dashboard
          </Button>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" className="page-shell">
      <Box>
        <Typography className="eyebrow">Session debrief</Typography>
        <Typography className="page-title">Your interview results</Typography>
        <Typography className="page-subtitle" sx={{ mb: 4 }}>
          A focused readout of what went well and where your next practice
          session can level up.
        </Typography>

        <Card className="score-hero">
          <CardContent sx={{ p: "0 !important" }}>
            <Typography component="h2">Overall score</Typography>
            <Typography component="p">
              Your combined signal across technical depth and communication
              clarity.
            </Typography>
          </CardContent>
          <span className="score-number">
            {evaluation.overallScore}
            <small>/10</small>
          </span>
        </Card>

        <Box className="score-grid">
          <Card className="score-card">
            <CardContent>
              <Box className="stat-card-top">
                <Typography className="stat-label">Technical score</Typography>
                <span className="stat-icon-badge stat-icon-indigo">
                  <CodeRoundedIcon fontSize="small" />
                </span>
              </Box>
              <strong>{evaluation.technicalScore}/10</strong>
            </CardContent>
          </Card>

          <Card className="score-card">
            <CardContent>
              <Box className="stat-card-top">
                <Typography className="stat-label">
                  Communication score
                </Typography>
                <span className="stat-icon-badge stat-icon-teal">
                  <ForumRoundedIcon fontSize="small" />
                </span>
              </Box>
              <strong style={{ color: "var(--accent)" }}>
                {evaluation.communicationScore}/10
              </strong>
            </CardContent>
          </Card>
        </Box>

        <Card className="result-section">
          <CardContent>
            <Typography component="h3">Skill-wise performance</Typography>

            {evaluation.skillScores.map((skill) => (
              <Box key={skill.id} className="skill-row">
                <div className="skill-label">
                  <span>{skill.skill}</span>
                  <span style={{ color: "var(--primary)" }}>
                    {skill.score}/10
                  </span>
                </div>
                <div className="skill-track">
                  <div
                    className="skill-fill"
                    style={{ width: `${skill.score * 10}%` }}
                  />
                </div>
              </Box>
            ))}
          </CardContent>
        </Card>

        <Card
          className="result-section"
          sx={{ borderLeft: "4px solid var(--success) !important" }}
        >
          <CardContent>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 1.5 }}>
              <CheckCircleRoundedIcon sx={{ color: "var(--success)" }} />
              <Typography component="h3" sx={{ m: "0 !important" }}>
                Strengths
              </Typography>
            </Box>
            <Typography>{evaluation.strengths}</Typography>
          </CardContent>
        </Card>

        <Card
          className="result-section"
          sx={{ borderLeft: "4px solid var(--coral) !important" }}
        >
          <CardContent>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 1.5 }}>
              <WarningAmberRoundedIcon sx={{ color: "var(--coral)" }} />
              <Typography component="h3" sx={{ m: "0 !important" }}>
                Weaknesses
              </Typography>
            </Box>
            <Typography>{evaluation.weaknesses}</Typography>
          </CardContent>
        </Card>

        <Card
          className="result-section"
          sx={{ borderLeft: "4px solid var(--primary) !important" }}
        >
          <CardContent>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 1.5 }}>
              <TipsAndUpdatesRoundedIcon sx={{ color: "var(--primary)" }} />
              <Typography component="h3" sx={{ m: "0 !important" }}>
                Suggestions
              </Typography>
            </Box>
            <Typography>{evaluation.suggestions}</Typography>
          </CardContent>
        </Card>

        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            gap: 2,
            mt: 4,
            flexWrap: "wrap",
          }}
        >
          <Button
            variant="outlined"
            size="large"
            startIcon={<ArrowBackRoundedIcon />}
            onClick={() => navigate("/dashboard")}
          >
            Back to Dashboard
          </Button>

          <Button
            variant="contained"
            size="large"
            className="gradient-cta-btn"
            startIcon={<MenuBookRoundedIcon />}
            onClick={() => navigate("/study-plan")}
          >
            View Study Plan
          </Button>
        </Box>
      </Box>
    </Container>
  );
};

export default Results;
