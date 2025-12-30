import { GoogleGenAI, Type } from "@google/genai";
import { SkillCategory } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Static fallbacks in case of API failure or rate limits for demo stability
const FALLBACK_QUESTIONS = [
  {
    question: "Which shortcut key is used to paste text in MS Word?",
    options: ["Ctrl+C", "Ctrl+V", "Ctrl+P", "Ctrl+X"],
    answer: "Ctrl+V",
    category: SkillCategory.OFFICE
  },
  {
    question: "What is the standard size of Bond Paper (Letter) in inches?",
    options: ["8.5 x 11", "8.5 x 13", "8.27 x 11.69", "11 x 17"],
    answer: "8.5 x 11",
    category: SkillCategory.PRINTING
  },
  {
    question: "Which device is used to connect multiple networks together?",
    options: ["Switch", "Hub", "Router", "Repeater"],
    answer: "Router",
    category: SkillCategory.NETWORKING
  }
];

export const generateAssessmentQuestions = async (category: SkillCategory, count: number = 3) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate ${count} multiple-choice questions for an OJT skill assessment testing: ${category}. 
      The questions should be practical and related to entry-level office or technical work.
      Provide 4 options per question.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              answer: { type: Type.STRING, description: "The correct option string text" },
            },
            required: ["question", "options", "answer"],
          },
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    throw new Error("No data returned");
  } catch (error) {
    console.error("Gemini Gen error, using fallbacks:", error);
    // Return filtered fallbacks if strict matching, or just generic ones for demo
    return FALLBACK_QUESTIONS.filter(q => q.category === category).length > 0 
      ? FALLBACK_QUESTIONS.filter(q => q.category === category)
      : FALLBACK_QUESTIONS; 
  }
};

export const generateCommunicationScenario = async () => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: "Generate a short, realistic workplace email scenario where an intern needs to reply to a supervisor or client. The situation should require politeness and clarity. Just return the scenario description.",
    });
    return response.text || "Scenario: You received an email from a client complaining that the printer you set up is not working. Reply to them professionally.";
  } catch (e) {
    return "Scenario: You need to request a sick leave for tomorrow due to a fever. Write an email to your supervisor.";
  }
};

export const evaluateCommunicationResponse = async (scenario: string, studentResponse: string): Promise<number> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Scenario: ${scenario}
      Student Response: "${studentResponse}"
      
      Rate this response on a scale of 0 to 100 based on Professionalism, Clarity, Grammar, and Tone.
      Return ONLY the number.`,
    });
    const score = parseInt(response.text?.trim() || "75");
    return isNaN(score) ? 75 : score;
  } catch (e) {
    console.error("Evaluation error", e);
    return 80; // Default fallback score
  }
};