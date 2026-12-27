import "dotenv/config";
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

export type InterviewType = "MCQ" | "TECHNICAL" | "HR";

export const generateInterviewQuestions = async (
  role: string,
  level: string,
  totalQuestions: number,
  personalizedContext?: {
    resumeAnalysis: unknown;
    jobDescriptionAnalysis: unknown;
    matchResult: unknown;
  },
  interviewType: InterviewType = "TECHNICAL"
) => {
  const personalization = personalizedContext
    ? `
PERSONALIZATION CONTEXT

RESUME ANALYSIS:
${JSON.stringify(personalizedContext.resumeAnalysis)}

JOB DESCRIPTION ANALYSIS:
${JSON.stringify(personalizedContext.jobDescriptionAnalysis)}

RESUME-JOB MATCH RESULT:
${JSON.stringify(personalizedContext.matchResult)}
`
    : "";

  const systemPrompt =
    interviewType === "HR"
      ? "You are an expert HR and behavioral interviewer who creates realistic, insightful behavioral interview questions."
      : interviewType === "MCQ"
      ? "You are an expert technical interviewer who creates high-quality multiple-choice interview questions with exactly 4 distinct options."
      : "You are an expert technical interviewer who creates high-quality, personalized interview questions.";

  const typeInstructions =
    interviewType === "MCQ"
      ? `
Interview Type: MCQ Based (Multiple Choice Questions)

MCQ Requirements:
- Every single question MUST be a multiple-choice question with EXACTLY 4 distinct options.
- Exactly 1 option should be clearly correct, and the other 3 should be plausible technical distractors.
- Do NOT prefix options with "A)", "B)", "1.", etc. — provide only the option text.
- Questions must test practical and conceptual knowledge relevant to ${role} at the ${level} level.

Return ONLY valid JSON using this exact structure:

{
  "questions": [
    {
      "question": "string",
      "options": ["option 1", "option 2", "option 3", "option 4"]
    }
  ]
}
`
      : interviewType === "HR"
      ? `
Interview Type: HR / Behavioral Interview

HR Requirements:
- Questions must focus on behavioral scenarios, communication, teamwork, conflict resolution, adaptability, ownership, problem-solving mindset, and career motivation tailored to a ${level} ${role} candidate.
- Encourage STAR-method responses (Situation, Task, Action, Result).

Return ONLY valid JSON using this structure:

{
  "questions": [
    {
      "question": "string"
    }
  ]
}
`
      : `
Interview Type: Technical Interview

Technical Requirements:
- Questions should feel like a real technical interview.
- Cover practical and conceptual knowledge.

Return ONLY valid JSON using this structure:

{
  "questions": [
    {
      "question": "string"
    }
  ]
}
`;

  const response = await client.chat.completions.create({
    model: "openai/gpt-oss-20b",

    response_format: {
      type: "json_object",
    },

    max_completion_tokens: 4096,

    temperature: 0.7,

    messages: [
      {
        role: "system",
        content: systemPrompt,
      },
      {
        role: "user",
        content: `
Generate ${totalQuestions} interview questions for:

Job Role: ${role}
Experience Level: ${level}

${personalization}

General Requirements:

- Questions must be relevant to the selected role.
- Match the difficulty to the experience level.
- Avoid duplicate questions.
- If personalization context is provided, prioritize important skills from the job description.
- Test skills that are supported by the candidate's resume.
- Include questions related to missing or weaker job requirements when appropriate.
- Use the candidate's projects, technologies, and experience when creating realistic questions.
- Do not ask about technologies that have no evidence in the provided resume unless they are explicitly required by the job description.
- Return exactly ${totalQuestions} questions.

${typeInstructions}

Do not include markdown.
Do not include explanations outside the JSON.
`,
      },
    ],
  });

  const content = response.choices[0]?.message?.content;

  if (!content) {
    throw new Error("AI returned an empty response");
  }

  return content;
};
