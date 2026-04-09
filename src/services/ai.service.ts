import Groq from 'groq-sdk';
import dotenv from 'dotenv';
import path from 'path';
import {
  generateQuestionsPrompt,
  evaluateAnswerPrompt,
  finalEvaluationPrompt,
} from '../prompts/interview.prompt';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const generate = async (prompt: string): Promise<string> => {
  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.7,
  });
  return response.choices[0]?.message?.content ?? '';
};

const parseJSON = (text: string) => {
  const clean = text.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
};

export const generateQuestions = async (
  cvText: string,
  role: string
): Promise<string[]> => {
  const text = await generate(generateQuestionsPrompt(cvText, role));
  return parseJSON(text);
};

export const evaluateAnswer = async (
  question: string,
  answer: string
): Promise<{ score: number; feedback: string; idealAnswer: string }> => {
  const text = await generate(evaluateAnswerPrompt(question, answer));
  return parseJSON(text);
};

export const generateFinalEvaluation = async (
  transcript: { question: string; answer: string; score: number }[]
): Promise<{
  overallScore: number;
  summary: string;
  strengths: string[];
  improvements: string[];
  verdict: string;
}> => {
  const text = await generate(finalEvaluationPrompt(transcript));
  return parseJSON(text);
};