import { useEffect, useRef, useState } from "react";
import {
  Container,
  Typography,
  Box,
  Button,
  CircularProgress,
  TextField,
  Card,
  CardContent,
  LinearProgress,
  Chip,
} from "@mui/material";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import MicRoundedIcon from "@mui/icons-material/MicRounded";
import StopRoundedIcon from "@mui/icons-material/StopRounded";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: {
    transcript: string;
  };
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionConstructor {
  new (): SpeechRecognitionLike;
}

interface Question {
  id: number;
  question: string;
  order: number;
  answer: {
    response: string;
  } | null;
}

const Interview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [savingQuestion, setSavingQuestion] = useState<number | null>(null);
  const [savedQuestion, setSavedQuestion] = useState<number | null>(null);
  const [evaluating, setEvaluating] = useState(false);
  const [listeningQuestionId, setListeningQuestionId] = useState<number | null>(
    null
  );
  const [speechError, setSpeechError] = useState("");
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const browserWindow = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  const speechRecognition =
    browserWindow.SpeechRecognition ?? browserWindow.webkitSpeechRecognition;

  const loadInterview = async () => {
    try {
      const response = await api.get(`/interviews/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const loadedQuestions = response.data.interview.questions;

      setQuestions(loadedQuestions);

      const initialAnswers: Record<number, string> = {};

      loadedQuestions.forEach((question: Question) => {
        initialAnswers[question.id] = question.answer?.response || "";
      });

      setAnswers(initialAnswers);
    } catch (error) {
      console.error(error);
      setError("Failed to load interview.");
    } finally {
      setLoading(false);
    }
  };

  const generateQuestions = async () => {
    try {
      setGenerating(true);
      setError("");

      const response = await api.post(
        `/interviews/${id}/generate-questions`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setQuestions(response.data.questions);
    } catch (error) {
      console.error(error);
      setError("Failed to generate questions.");
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    loadInterview();
  }, [id]);

  useEffect(() => {
    return () => {
      const recognition = recognitionRef.current;
      recognitionRef.current = null;
      recognition?.stop();
    };
  }, []);

  if (loading) {
    return (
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
          Loading your interview session...
        </Typography>
      </Box>
    );
  }

  const handleAnswerChange = (questionId: number, value: string) => {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: value,
    }));
  };

  const startVoiceAnswer = (questionId: number) => {
    if (!speechRecognition) {
      setSpeechError(
        "Voice input is not supported in this browser. Try Chrome or Edge."
      );
      return;
    }

    recognitionRef.current?.stop();

    const recognition = new speechRecognition();
    const startingAnswer = answers[questionId] || "";
    let finalTranscript = "";
    recognition.lang = navigator.language || "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let interimTranscript = "";

      for (
        let index = event.resultIndex;
        index < event.results.length;
        index += 1
      ) {
        const result = event.results[index];
        const transcriptPart = result[0].transcript.trim();

        if (result.isFinal) {
          finalTranscript += `${finalTranscript ? " " : ""}${transcriptPart}`;
        } else {
          interimTranscript += `${
            interimTranscript ? " " : ""
          }${transcriptPart}`;
        }
      }

      const transcript = [finalTranscript, interimTranscript]
        .filter(Boolean)
        .join(" ");
      const separator = startingAnswer && transcript ? " " : "";
      handleAnswerChange(
        questionId,
        `${startingAnswer}${separator}${transcript}`
      );
    };
    recognition.onerror = (event) => {
      setSpeechError(
        event.error === "not-allowed"
          ? "Microphone access was denied. Allow microphone access in your browser settings to use voice input."
          : `Voice recognition failed (${event.error}). Please try again or type your answer.`
      );
    };
    recognition.onend = () => {
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
        setListeningQuestionId(null);
      }
    };

    recognitionRef.current = recognition;
    setListeningQuestionId(questionId);
    setSpeechError("");

    try {
      recognition.start();
    } catch (error) {
      console.error(error);
      recognitionRef.current = null;
      setListeningQuestionId(null);
      setSpeechError("Could not start voice recognition. Please try again.");
    }
  };

  const stopVoiceAnswer = () => {
    recognitionRef.current?.stop();
  };

  const saveAnswer = async (questionId: number) => {
    try {
      setSavingQuestion(questionId);

      await api.post(
        `/interviews/questions/${questionId}/answer`,
        {
          response: answers[questionId] || "",
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSavedQuestion(questionId);

      setTimeout(() => {
        setSavedQuestion(null);
      }, 2000);
    } catch (error) {
      console.error(error);
      alert("Failed to save answer.");
    } finally {
      setSavingQuestion(null);
    }
  };

  const handleSubmitInterview = async () => {
    try {
      setEvaluating(true);
      setError("");

      await api.post(
        `/interviews/${id}/evaluate`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      navigate(`/results/${id}`);
    } catch (error) {
      console.error(error);
      setError("Failed to evaluate interview.");
    } finally {
      setEvaluating(false);
    }
  };

  const answeredCount = questions.filter(
    (q) => (answers[q.id] || "").trim().length > 0
  ).length;
  const progressPct =
    questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;

  return (
    <Container maxWidth="md" className="page-shell interview-shell">
      <Typography className="eyebrow">Live practice session</Typography>
      <Typography className="page-title">Think out loud.</Typography>
      <Typography className="page-subtitle" sx={{ mb: 4 }}>
        Answer each question as if you were in the room. Save each response when
        it feels ready.
      </Typography>

      {error && (
        <Typography className="error-message" sx={{ mb: 3 }}>
          {error}
        </Typography>
      )}

      {questions.length === 0 ? (
        <Box className="surface surface-pad" sx={{ textAlign: "center", py: 6 }}>
          <Typography variant="h5" sx={{ mb: 1 }}>
            Your interview room is ready
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Generate your tailored AI interview questions to begin practicing.
          </Typography>

          <Button
            variant="contained"
            size="large"
            className="gradient-cta-btn"
            startIcon={!generating && <AutoAwesomeRoundedIcon />}
            onClick={generateQuestions}
            disabled={generating}
          >
            {generating ? "Generating AI Questions..." : "Generate AI Questions"}
          </Button>
        </Box>
      ) : (
        <>
          <Box className="interview-progress-bar">
            <Box sx={{ flex: 1 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 1,
                }}
              >
                <Typography sx={{ fontWeight: 700, fontSize: "0.9rem" }}>
                  Session Progress
                </Typography>
                <Typography
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    color: "var(--primary)",
                  }}
                >
                  {answeredCount} of {questions.length} answered ({progressPct}%)
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={progressPct}
                sx={{
                  height: 8,
                  borderRadius: 999,
                  backgroundColor: "var(--bg-subtle)",
                  "& .MuiLinearProgress-bar": {
                    borderRadius: 999,
                    background: "var(--cta-gradient)",
                  },
                }}
              />
            </Box>
          </Box>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {questions.map((question) => {
              const hasAnswer = (answers[question.id] || "").trim().length > 0;
              return (
                <Card key={question.id} className="question-card">
                  <CardContent>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1.5,
                        mb: 2,
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1.75,
                        }}
                      >
                        <span className="question-number">{question.order}</span>
                        <Typography variant="h6">
                          Question {question.order}
                        </Typography>
                      </Box>

                      {hasAnswer && (
                        <Chip
                          size="small"
                          label="Drafted"
                          sx={{
                            backgroundColor: "var(--accent-soft)",
                            color: "var(--accent)",
                          }}
                        />
                      )}
                    </Box>

                    <Typography
                      sx={{
                        mb: 2.5,
                        fontSize: "1.03rem",
                        lineHeight: 1.65,
                        color: "var(--ink)",
                      }}
                    >
                      {question.question}
                    </Typography>

                    <TextField
                      fullWidth
                      multiline
                      minRows={5}
                      label="Your Answer"
                      placeholder="Structure your thoughts clearly (context, approach, trade-offs, outcome)..."
                      value={answers[question.id] || ""}
                      disabled={listeningQuestionId === question.id}
                      onChange={(e) =>
                        handleAnswerChange(question.id, e.target.value)
                      }
                    />

                    <Box sx={{ mt: 1.5 }}>
                      <Button
                        variant={
                          listeningQuestionId === question.id
                            ? "contained"
                            : "outlined"
                        }
                        color={
                          listeningQuestionId === question.id
                            ? "error"
                            : "primary"
                        }
                        startIcon={
                          listeningQuestionId === question.id ? (
                            <StopRoundedIcon />
                          ) : (
                            <MicRoundedIcon />
                          )
                        }
                        disabled={
                          !speechRecognition ||
                          (listeningQuestionId !== null &&
                            listeningQuestionId !== question.id)
                        }
                        onClick={() =>
                          listeningQuestionId === question.id
                            ? stopVoiceAnswer()
                            : startVoiceAnswer(question.id)
                        }
                      >
                        {listeningQuestionId === question.id
                          ? "Stop recording"
                          : "Answer with voice"}
                      </Button>
                      <Typography
                        role={speechError ? "alert" : "status"}
                        aria-live="polite"
                        color={speechError ? "error" : "text.secondary"}
                        variant="body2"
                        sx={{ mt: 1 }}
                      >
                        {speechError ||
                          (listeningQuestionId === question.id
                            ? "Listening... Your speech is being transcribed above."
                            : !speechRecognition
                              ? "Voice input requires a supported browser such as Chrome or Edge."
                              : "Allow microphone access when prompted. You can edit the transcription before saving.")}
                      </Typography>
                    </Box>

                    <Box className="answer-actions">
                      <Button
                        variant="outlined"
                        startIcon={<SaveRoundedIcon fontSize="small" />}
                        disabled={savingQuestion === question.id}
                        onClick={() => saveAnswer(question.id)}
                      >
                        {savingQuestion === question.id
                          ? "Saving..."
                          : "Save answer"}
                      </Button>

                      {savedQuestion === question.id && (
                        <Typography className="saved-message">
                          <CheckCircleRoundedIcon fontSize="small" />
                          Answer saved
                        </Typography>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              );
            })}

            {/* SUBMIT INTERVIEW BUTTON */}
            <Box className="submit-panel">
              <Box>
                <Typography variant="h6" sx={{ color: "#ffffff" }}>
                  Ready for your AI evaluation?
                </Typography>
                <Typography component="p">
                  Make sure you&apos;ve saved your answers above before
                  submitting.
                </Typography>
              </Box>
              <Button
                variant="contained"
                size="large"
                className="hero-primary-btn"
                endIcon={!evaluating && <SendRoundedIcon />}
                onClick={handleSubmitInterview}
                disabled={evaluating}
              >
                {evaluating
                  ? "AI is evaluating..."
                  : "Submit Interview"}
              </Button>
            </Box>
          </Box>
        </>
      )}
    </Container>
  );
};

export default Interview;
