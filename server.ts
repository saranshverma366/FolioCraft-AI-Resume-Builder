import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  analyzeAtsCompatibility,
  checkGrammar,
  enhanceBulletPoints,
  enhanceProjectDescription,
  generateFullResumePolish,
  generateProfessionalSummary,
  matchJobDescription,
  reviewResume,
  suggestSkills,
} from './server/gemini.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function handleApiError(res: Response, err: unknown) {
  const status =
    typeof err === 'object' && err !== null && 'status' in err && typeof (err as { status: unknown }).status === 'number'
      ? (err as { status: number }).status
      : 500;
  const rawMessage = err instanceof Error ? err.message : 'Unexpected AI service error.';

  if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('PERMISSION_DENIED')) {
    res.status(403).json({
      error: 'The Gemini API key appears invalid or lacks permission. Please verify it in Settings > Secrets.',
    });
    return;
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
    res.status(429).json({
      error: 'AI quota limit reached temporarily. Please wait a moment and try again.',
    });
    return;
  }
  res.status(status >= 400 && status < 600 ? status : 500).json({
    error: rawMessage.slice(0, 300),
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/ai/summary', async (req: Request, res: Response) => {
    try {
      if (!isPlainObject(req.body) || !isPlainObject(req.body.resume)) {
        res.status(400).json({ error: 'Valid resume data is required.' });
        return;
      }
      const result = await generateProfessionalSummary({
        resume: req.body.resume,
        targetRole: typeof req.body.targetRole === 'string' ? req.body.targetRole.slice(0, 150) : undefined,
        tone: typeof req.body.tone === 'string' ? req.body.tone.slice(0, 100) : undefined,
      });
      res.json(result);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post('/api/ai/enhance-bullets', async (req: Request, res: Response) => {
    try {
      if (!isPlainObject(req.body) || typeof req.body.responsibilities !== 'string') {
        res.status(400).json({ error: 'Experience responsibilities text is required.' });
        return;
      }
      if (!req.body.responsibilities.trim() && !(typeof req.body.achievements === 'string' && req.body.achievements.trim())) {
        res.status(400).json({ error: 'Please add at least one responsibility or achievement first.' });
        return;
      }
      const result = await enhanceBulletPoints({
        role: typeof req.body.role === 'string' ? req.body.role.slice(0, 150) : undefined,
        company: typeof req.body.company === 'string' ? req.body.company.slice(0, 150) : undefined,
        responsibilities: req.body.responsibilities.slice(0, 6000),
        achievements: typeof req.body.achievements === 'string' ? req.body.achievements.slice(0, 4000) : undefined,
        targetRole: typeof req.body.targetRole === 'string' ? req.body.targetRole.slice(0, 150) : undefined,
      });
      res.json(result);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post('/api/ai/suggest-skills', async (req: Request, res: Response) => {
    try {
      if (!isPlainObject(req.body) || typeof req.body.targetRole !== 'string' || !req.body.targetRole.trim()) {
        res.status(400).json({ error: 'Please enter a target role or professional title first.' });
        return;
      }
      const result = await suggestSkills({
        targetRole: req.body.targetRole.slice(0, 150),
        currentSkills: isPlainObject(req.body.currentSkills)
          ? (req.body.currentSkills as Record<string, string[]>)
          : {},
        resumeSummary: typeof req.body.resumeSummary === 'string' ? req.body.resumeSummary.slice(0, 1500) : undefined,
        experienceText: typeof req.body.experienceText === 'string' ? req.body.experienceText.slice(0, 2500) : undefined,
      });
      res.json(result);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post('/api/ai/enhance-project', async (req: Request, res: Response) => {
    try {
      if (!isPlainObject(req.body) || typeof req.body.name !== 'string' || !req.body.name.trim()) {
        res.status(400).json({ error: 'Project name is required.' });
        return;
      }
      const result = await enhanceProjectDescription({
        name: req.body.name.slice(0, 180),
        description: typeof req.body.description === 'string' ? req.body.description.slice(0, 3000) : '',
        technologies: typeof req.body.technologies === 'string' ? req.body.technologies.slice(0, 500) : '',
        contributions: typeof req.body.contributions === 'string' ? req.body.contributions.slice(0, 3000) : undefined,
      });
      res.json(result);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post('/api/ai/generate-resume', async (req: Request, res: Response) => {
    try {
      if (!isPlainObject(req.body) || !isPlainObject(req.body.resume)) {
        res.status(400).json({ error: 'Valid resume data is required.' });
        return;
      }
      const result = await generateFullResumePolish({
        resume: req.body.resume,
        targetRole: typeof req.body.targetRole === 'string' ? req.body.targetRole.slice(0, 150) : undefined,
        jobDescription: typeof req.body.jobDescription === 'string' ? req.body.jobDescription.slice(0, 8000) : undefined,
      });
      res.json(result);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post('/api/ai/ats-analyze', async (req: Request, res: Response) => {
    try {
      if (!isPlainObject(req.body) || !isPlainObject(req.body.resume)) {
        res.status(400).json({ error: 'Valid resume data is required for ATS analysis.' });
        return;
      }
      const result = await analyzeAtsCompatibility({
        resume: req.body.resume,
        jobDescription: typeof req.body.jobDescription === 'string' ? req.body.jobDescription.slice(0, 10000) : undefined,
        targetRole: typeof req.body.targetRole === 'string' ? req.body.targetRole.slice(0, 150) : undefined,
      });
      res.json(result);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post('/api/ai/match-job', async (req: Request, res: Response) => {
    try {
      if (
        !isPlainObject(req.body) ||
        !isPlainObject(req.body.resume) ||
        typeof req.body.jobDescription !== 'string' ||
        req.body.jobDescription.trim().length < 20
      ) {
        res.status(400).json({ error: 'Please paste a job description (at least 20 characters) to tailor your resume.' });
        return;
      }
      const result = await matchJobDescription({
        resume: req.body.resume,
        jobDescription: req.body.jobDescription.slice(0, 10000),
      });
      res.json(result);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post('/api/ai/grammar-check', async (req: Request, res: Response) => {
    try {
      if (!isPlainObject(req.body) || !isPlainObject(req.body.resume)) {
        res.status(400).json({ error: 'Valid resume data is required.' });
        return;
      }
      const result = await checkGrammar({ resume: req.body.resume });
      res.json(result);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post('/api/ai/review-resume', async (req: Request, res: Response) => {
    try {
      if (!isPlainObject(req.body) || !isPlainObject(req.body.resume)) {
        res.status(400).json({ error: 'Valid resume data is required.' });
        return;
      }
      const result = await reviewResume({
        resume: req.body.resume,
        targetRole: typeof req.body.targetRole === 'string' ? req.body.targetRole.slice(0, 150) : undefined,
      });
      res.json(result);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*all', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FolioCraft server running on http://localhost:${PORT}`);
  });
}

startServer();
