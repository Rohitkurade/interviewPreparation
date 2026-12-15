import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Typography,
} from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import FitnessCenterRoundedIcon from "@mui/icons-material/FitnessCenterRounded";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

interface Recommendation {
  skill: string;
  score: number;
  priority: string;
  topics: string[];
  exercises: string[];
}

interface StudyPlanData {
  recommendations: Recommendation[];
}

const StudyPlan = () => {
  const navigate = useNavigate();
  const { token } = useAuth();

  const [studyPlan, setStudyPlan] = useState<StudyPlanData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStudyPlan = async () => {
      try {
        const response = await api.get("/study-plan", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setStudyPlan(response.data);
      } catch (error: any) {
        console.error("Failed to fetch study plan:", error);

        setError(
          error.response?.data?.message || "Failed to generate study plan."
        );
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchStudyPlan();
    }
  }, [token]);

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 10 }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
          }}
        >
          <CircularProgress />

          <Typography color="text.secondary">
            Creating your personalized study plan...
          </Typography>
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Card>
          <CardContent sx={{ textAlign: "center", py: 6 }}>
            <Typography variant="h6">Unable to generate study plan</Typography>

            <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
              {error}
            </Typography>

            <Button
              variant="contained"
              onClick={() => navigate("/dashboard")}
            >
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </Container>
    );
  }

  const getPriorityStyle = (priority: string) => {
    if (priority === "High") {
      return { bg: "var(--coral-soft)", color: "var(--coral)" };
    }
    if (priority === "Medium") {
      return { bg: "var(--amber-soft)", color: "var(--amber)" };
    }
    return { bg: "var(--success-soft)", color: "var(--success)" };
  };

  return (
    <Container maxWidth="md" className="page-shell">
      <Box sx={{ mb: 5 }}>
        <Typography className="eyebrow">Personalized preparation</Typography>
        <Typography className="page-title">Your study plan</Typography>
        <Typography className="page-subtitle">
          Focus on the skills that will have the biggest impact on your
          interview performance.
        </Typography>
      </Box>

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 3,
        }}
      >
        {studyPlan?.recommendations.map((recommendation) => {
          const priorityColors = getPriorityStyle(recommendation.priority);
          return (
            <Card key={recommendation.skill} className="study-plan-card">
              <CardContent>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: 2,
                    mb: 2,
                  }}
                >
                  <Box>
                    <Typography className="study-skill">
                      {recommendation.skill}
                    </Typography>

                    <Typography color="text.secondary" sx={{ mt: 0.4 }}>
                      Current score: <strong>{recommendation.score}/10</strong>
                    </Typography>
                  </Box>

                  <Chip
                    label={`${recommendation.priority} Priority`}
                    sx={{
                      backgroundColor: priorityColors.bg,
                      color: priorityColors.color,
                      fontWeight: 700,
                    }}
                  />
                </Box>

                <Box className="analytics-skill-track" sx={{ mb: 3 }}>
                  <Box
                    className="analytics-skill-fill"
                    sx={{ width: `${recommendation.score * 10}%` }}
                  />
                </Box>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                    gap: 2,
                  }}
                >
                  <Box className="study-subpanel">
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        mb: 1,
                      }}
                    >
                      <MenuBookRoundedIcon
                        sx={{ fontSize: 18, color: "var(--primary)" }}
                      />
                      <Typography className="study-section-title">
                        Topics to study
                      </Typography>
                    </Box>

                    <Box
                      component="ul"
                      sx={{
                        mt: 1,
                        pl: 2.5,
                        mb: 0,
                      }}
                    >
                      {recommendation.topics.map((topic) => (
                        <Typography
                          component="li"
                          key={topic}
                          className="study-item"
                        >
                          {topic}
                        </Typography>
                      ))}
                    </Box>
                  </Box>

                  <Box className="study-subpanel">
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        mb: 1,
                      }}
                    >
                      <FitnessCenterRoundedIcon
                        sx={{ fontSize: 18, color: "var(--accent)" }}
                      />
                      <Typography className="study-section-title">
                        Practical exercises
                      </Typography>
                    </Box>

                    <Box
                      component="ul"
                      sx={{
                        mt: 1,
                        pl: 2.5,
                        mb: 0,
                      }}
                    >
                      {recommendation.exercises.map((exercise) => (
                        <Typography
                          component="li"
                          key={exercise}
                          className="study-item"
                        >
                          {exercise}
                        </Typography>
                      ))}
                    </Box>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          );
        })}
      </Box>

      <Box sx={{ mt: 4 }}>
        <Button
          variant="outlined"
          startIcon={<ArrowBackRoundedIcon />}
          onClick={() => navigate("/dashboard")}
        >
          Back to Dashboard
        </Button>
      </Box>
    </Container>
  );
};

export default StudyPlan;
