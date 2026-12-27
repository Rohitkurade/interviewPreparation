import { useEffect, useState } from "react";
import {
  Button,
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Chip,
} from "@mui/material";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import AssignmentTurnedInRoundedIcon from "@mui/icons-material/AssignmentTurnedInRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import EmojiEventsRoundedIcon from "@mui/icons-material/EmojiEventsRounded";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import NorthEastRoundedIcon from "@mui/icons-material/NorthEastRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

interface Evaluation {
  overallScore: number;
  technicalScore: number;
  communicationScore: number;
}

interface Interview {
  id: number;
  role: string;
  level: string;
  totalQuestions: number;
  createdAt: string;
  evaluation: Evaluation | null;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, token } = useAuth();

  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<any>(null);

  useEffect(() => {
    const fetchInterviews = async () => {
      try {
        const response = await api.get("/interviews", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const analyticsResponse = await api.get("/analytics", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setInterviews(response.data.interviews);
        setAnalytics(analyticsResponse.data);
      } catch (error) {
        console.error("Failed to fetch interviews:", error);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchInterviews();
    }
  }, [token]);

  const evaluatedInterviews = interviews.filter(
    (interview) => interview.evaluation !== null
  );

  const averageScore =
    evaluatedInterviews.length > 0
      ? (
          evaluatedInterviews.reduce(
            (sum, interview) =>
              sum + (interview.evaluation?.overallScore || 0),
            0
          ) / evaluatedInterviews.length
        ).toFixed(1)
      : "0.0";

  const bestScore =
    evaluatedInterviews.length > 0
      ? Math.max(
          ...evaluatedInterviews.map(
            (interview) => interview.evaluation?.overallScore || 0
          )
        )
      : 0;

  const formatRole = (role: string) => {
    return role
      .replace("_", " ")
      .toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const formatLevel = (level: string) => {
    return level.charAt(0) + level.slice(1).toLowerCase();
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString();
  };

  const strongestSkill =
    analytics?.skillPerformance?.length > 0
      ? [...analytics.skillPerformance].sort(
          (a: any, b: any) => b.score - a.score
        )[0]
      : null;

  const weakestSkill =
    analytics?.skillPerformance?.length > 0
      ? [...analytics.skillPerformance].sort(
          (a: any, b: any) => a.score - b.score
        )[0]
      : null;

  const latestScore =
    analytics?.scoreHistory?.length > 0
      ? analytics.scoreHistory[analytics.scoreHistory.length - 1].score
      : null;

  const previousScore =
    analytics?.scoreHistory?.length > 1
      ? analytics.scoreHistory[analytics.scoreHistory.length - 2].score
      : null;

  const scoreChange =
    latestScore !== null && previousScore !== null
      ? Number((latestScore - previousScore).toFixed(1))
      : null;

  const getScoreChipColor = (score: number): "success" | "warning" | "error" => {
    if (score >= 7) return "success";
    if (score >= 5) return "warning";
    return "error";
  };

  return (
    <Container maxWidth="lg" className="page-shell">
      <Box>
        {/* Hero Banner */}
        <Box className="hero-banner">
          <Box sx={{ position: "relative", zIndex: 1 }}>
            <Typography className="eyebrow">Intervexa practice workspace</Typography>
            <Typography className="page-title">
              Welcome back, {user?.name || "Candidate"}
            </Typography>
            <Typography className="page-subtitle">
              Track your interview performance, spot skill gaps, and sharpen
              your answers with AI feedback.
            </Typography>
          </Box>

          <Box className="hero-actions">
            <Button
              variant="outlined"
              size="large"
              className="hero-glass-btn"
              startIcon={<MenuBookRoundedIcon />}
              onClick={() => navigate("/study-plan")}
            >
              Study Plan
            </Button>

            <Button
              variant="outlined"
              size="large"
              className="hero-glass-btn"
              startIcon={<DescriptionOutlinedIcon />}
              onClick={() => navigate("/resume-match")}
            >
              Resume Match
            </Button>

            <Button
              variant="contained"
              size="large"
              className="hero-primary-btn"
              startIcon={<AddRoundedIcon />}
              onClick={() => navigate("/create-interview")}
            >
              Start Interview
            </Button>
          </Box>
        </Box>

        {/* Statistics */}
        <Box className="dashboard-grid">
          <Card className="stat-card">
            <CardContent>
              <Box className="stat-card-top">
                <Typography className="stat-label">Total interviews</Typography>
                <span className="stat-icon-badge stat-icon-indigo">
                  <AssignmentTurnedInRoundedIcon fontSize="small" />
                </span>
              </Box>
              <Typography className="stat-value">{interviews.length}</Typography>
            </CardContent>
          </Card>

          <Card className="stat-card">
            <CardContent>
              <Box className="stat-card-top">
                <Typography className="stat-label">Average score</Typography>
                <span className="stat-icon-badge stat-icon-teal">
                  <TrendingUpRoundedIcon fontSize="small" />
                </span>
              </Box>
              <Typography className="stat-value">
                {averageScore}
                <small>/10</small>
              </Typography>
            </CardContent>
          </Card>

          <Card className="stat-card">
            <CardContent>
              <Box className="stat-card-top">
                <Typography className="stat-label">Best score</Typography>
                <span className="stat-icon-badge stat-icon-amber">
                  <EmojiEventsRoundedIcon fontSize="small" />
                </span>
              </Box>
              <Typography className="stat-value">
                {bestScore}
                <small>/10</small>
              </Typography>
            </CardContent>
          </Card>
        </Box>

        {/* Performance Analytics */}
        {analytics && analytics.scoreHistory.length > 0 && (
          <Box className="analytics-section">
            <Box sx={{ mb: 2 }}>
              <Typography className="eyebrow">Performance analytics</Typography>
              <Typography component="h2" className="section-title">
                Score progress
              </Typography>
              <Typography className="page-subtitle">
                Track how your interview performance changes over time.
              </Typography>
            </Box>

            <Card className="analytics-chart-card">
              <CardContent>
                <ResponsiveContainer width="100%" height={320}>
                  <AreaChart
                    data={analytics.scoreHistory.map(
                      (item: any, index: number) => ({
                        interview: `Interview ${index + 1}`,
                        score: item.score,
                      })
                    )}
                    margin={{
                      top: 14,
                      right: 20,
                      left: -10,
                      bottom: 10,
                    }}
                  >
                    <defs>
                      <linearGradient
                        id="scoreAreaGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="var(--primary)"
                          stopOpacity={0.35}
                        />
                        <stop
                          offset="95%"
                          stopColor="var(--accent)"
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      strokeDasharray="4 4"
                      stroke="var(--line)"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="interview"
                      stroke="var(--muted)"
                      tick={{ fill: "var(--muted)", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <YAxis
                      domain={[0, 10]}
                      ticks={[0, 2, 4, 6, 8, 10]}
                      stroke="var(--muted)"
                      tick={{ fill: "var(--muted)", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--bg-surface)",
                        borderColor: "var(--line)",
                        borderRadius: 12,
                        color: "var(--ink)",
                        boxShadow: "var(--shadow-small)",
                      }}
                      itemStyle={{
                        color: "var(--primary)",
                        fontWeight: 700,
                      }}
                    />

                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="var(--primary)"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#scoreAreaGradient)"
                      dot={{
                        r: 5,
                        fill: "var(--bg-surface)",
                        stroke: "var(--primary)",
                        strokeWidth: 2.5,
                      }}
                      activeDot={{
                        r: 7,
                        fill: "var(--accent)",
                        stroke: "#ffffff",
                        strokeWidth: 2,
                      }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Box>
        )}

        {/* Skill Performance */}
        {analytics && analytics.skillPerformance.length > 0 && (
          <Box className="skill-performance-section">
            <Box sx={{ mb: 2 }}>
              <Typography className="eyebrow">Skill analysis</Typography>
              <Typography component="h2" className="section-title">
                Skill performance
              </Typography>
              <Typography className="page-subtitle">
                See which technical areas are strong and where you can improve.
              </Typography>
            </Box>

            <Card className="skill-performance-card">
              <CardContent>
                {analytics.skillPerformance.map((skill: any) => (
                  <Box key={skill.skill} className="analytics-skill-row">
                    <Box className="analytics-skill-header">
                      <Typography className="analytics-skill-name">
                        {skill.skill}
                      </Typography>

                      <Typography className="analytics-skill-score">
                        {skill.score}/10
                      </Typography>
                    </Box>

                    <Box className="analytics-skill-track">
                      <Box
                        className="analytics-skill-fill"
                        sx={{
                          width: `${skill.score * 10}%`,
                        }}
                      />
                    </Box>
                  </Box>
                ))}
              </CardContent>
            </Card>
          </Box>
        )}

        {/* AI Performance Insights */}
        {analytics && analytics.skillPerformance.length > 0 && (
          <Box className="insights-section">
            <Box sx={{ mb: 2 }}>
              <Typography className="eyebrow">Performance insights</Typography>
              <Typography component="h2" className="section-title">
                What your results say
              </Typography>
              <Typography className="page-subtitle">
                A quick summary of your current interview performance.
              </Typography>
            </Box>

            <Box className="insights-grid">
              <Card className="insight-card">
                <CardContent>
                  <Box className="insight-icon insight-icon-success">
                    <StarRoundedIcon fontSize="small" />
                  </Box>

                  <Typography className="insight-label">
                    Strongest skill
                  </Typography>

                  <Typography className="insight-value">
                    {strongestSkill?.skill}
                  </Typography>

                  <Typography className="insight-description">
                    You&apos;re currently strongest in this area with a score
                    of {strongestSkill?.score}/10.
                  </Typography>
                </CardContent>
              </Card>

              <Card className="insight-card">
                <CardContent>
                  <Box className="insight-icon insight-icon-coral">
                    <BoltRoundedIcon fontSize="small" />
                  </Box>

                  <Typography className="insight-label">
                    Needs improvement
                  </Typography>

                  <Typography className="insight-value">
                    {weakestSkill?.skill}
                  </Typography>

                  <Typography className="insight-description">
                    Focus on this area to improve your overall interview
                    performance.
                  </Typography>
                </CardContent>
              </Card>

              <Card className="insight-card">
                <CardContent>
                  <Box className="insight-icon insight-icon-primary">
                    <NorthEastRoundedIcon fontSize="small" />
                  </Box>

                  <Typography className="insight-label">
                    Latest performance
                  </Typography>

                  <Typography className="insight-value">
                    {latestScore}/10
                  </Typography>

                  <Typography className="insight-description">
                    {scoreChange !== null
                      ? scoreChange > 0
                        ? `Up ${scoreChange} points from your previous interview.`
                        : scoreChange < 0
                        ? `Down ${Math.abs(scoreChange)} points from your previous interview.`
                        : "Same score as your previous interview."
                      : "Complete more interviews to track your progress."}
                  </Typography>
                </CardContent>
              </Card>
            </Box>
          </Box>
        )}

        {/* Interview History */}
        <div className="history-heading">
          <Typography component="h2">Interview history</Typography>
          <Chip
            label={`${interviews.length} sessions`}
            size="small"
            sx={{
              backgroundColor: "var(--primary-soft)",
              color: "var(--primary)",
            }}
          />
        </div>

        {loading ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              py: 6,
            }}
          >
            <CircularProgress />
          </Box>
        ) : interviews.length === 0 ? (
          <Card>
            <CardContent sx={{ textAlign: "center", py: 6 }}>
              <Typography variant="h6">No interviews yet</Typography>

              <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
                Start your first AI interview to see your results and analytics
                here.
              </Typography>

              <Button
                variant="contained"
                className="gradient-cta-btn"
                startIcon={<AddRoundedIcon />}
                onClick={() => navigate("/create-interview")}
              >
                Start First Interview
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
          >
            {interviews.map((interview) => (
              <Card key={interview.id} className="history-card">
                <CardContent>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 2,
                      flexWrap: "wrap",
                    }}
                  >
                    <Box>
                      <Typography variant="h6">
                        {formatRole(interview.role)}
                      </Typography>

                      <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                        {formatLevel(interview.level)} •{" "}
                        {interview.totalQuestions} Questions •{" "}
                        {formatDate(interview.createdAt)}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        flexWrap: "wrap",
                      }}
                    >
                      {interview.evaluation ? (
                        <>
                          <Chip
                            className="status-chip"
                            label={`${interview.evaluation.overallScore}/10`}
                            color={getScoreChipColor(
                              interview.evaluation.overallScore
                            )}
                          />

                          <Button
                            variant="outlined"
                            endIcon={<ArrowForwardRoundedIcon />}
                            onClick={() =>
                              navigate(`/results/${interview.id}`)
                            }
                          >
                            View Results
                          </Button>
                        </>
                      ) : (
                        <>
                          <Chip
                            className="status-chip"
                            label="Not Evaluated"
                            variant="outlined"
                          />

                          <Button
                            variant="contained"
                            size="small"
                            onClick={() =>
                              navigate(`/interview/${interview.id}`)
                            }
                          >
                            Continue
                          </Button>
                        </>
                      )}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
      </Box>
    </Container>
  );
};

export default Dashboard;
