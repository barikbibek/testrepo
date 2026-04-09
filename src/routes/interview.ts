import { Router, Request, Response } from 'express';
import {
  generateQuestions,
  evaluateAnswer,
  generateFinalEvaluation,
} from '../services/ai.service';

const router = Router();

// POST /api/interview/start
// Takes CV text + role, returns 8 questions
router.post('/start', async (req: Request, res: Response) => {
  const { cvText, role } = req.body;

  if (!cvText || !role) {
    res.status(400).json({ error: 'cvText and role are required' });
    return;
  }

  try {
    const questions = await generateQuestions(cvText, role);
    res.json({ questions });
  } catch (err) {
    console.error('Error generating questions:', err);
    res.status(500).json({ error: 'Failed to generate questions' });
  }
});

// POST /api/interview/evaluate
// Takes one question + answer, returns score + feedback
router.post('/evaluate', async (req: Request, res: Response) => {
  const { question, answer } = req.body;

  if (!question || !answer) {
    res.status(400).json({ error: 'question and answer are required' });
    return;
  }

  try {
    const evaluation = await evaluateAnswer(question, answer);
    res.json(evaluation);
  } catch (err) {
    console.error('Error evaluating answer:', err);
    res.status(500).json({ error: 'Failed to evaluate answer' });
  }
});

// POST /api/interview/final
// Takes full transcript, returns overall evaluation
router.post('/final', async (req: Request, res: Response) => {
  const { transcript } = req.body;

  if (!transcript || !Array.isArray(transcript)) {
    res.status(400).json({ error: 'transcript array is required' });
    return;
  }

  try {
    const evaluation = await generateFinalEvaluation(transcript);
    res.json(evaluation);
  } catch (err) {
    console.error('Error generating final evaluation:', err);
    res.status(500).json({ error: 'Failed to generate final evaluation' });
  }
});

export default router;