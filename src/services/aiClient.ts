import type {
  AiBulletEnhanceResponse,
  AiFullPolishResponse,
  AiProjectEnhanceResponse,
  AiSkillsSuggestResponse,
  AiSummaryResponse,
  AtsAnalysisResult,
  GrammarCheckResult,
  JobMatchResult,
  ResumeData,
  ResumeReviewResult,
} from '../types/resume';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new Error('Received an invalid response from the AI server.');
  }

  if (!response.ok) {
    const errMsg =
      typeof data === 'object' && data !== null && 'error' in data && typeof (data as { error: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `AI request failed (${response.status})`;
    throw new Error(errMsg);
  }

  return data as T;
}

export const aiClient = {
  generateSummary: (resume: ResumeData, targetRole?: string, tone?: string) =>
    postJson<AiSummaryResponse>('/api/ai/summary', { resume, targetRole, tone }),

  enhanceBullets: (payload: {
    role?: string;
    company?: string;
    responsibilities: string;
    achievements?: string;
    targetRole?: string;
  }) => postJson<AiBulletEnhanceResponse>('/api/ai/enhance-bullets', payload),

  suggestSkills: (payload: {
    targetRole: string;
    currentSkills: ResumeData['skills'];
    resumeSummary?: string;
    experienceText?: string;
  }) => postJson<AiSkillsSuggestResponse>('/api/ai/suggest-skills', payload),

  enhanceProject: (payload: {
    name: string;
    description: string;
    technologies: string;
    contributions?: string;
  }) => postJson<AiProjectEnhanceResponse>('/api/ai/enhance-project', payload),

  generateFullPolish: (resume: ResumeData, targetRole?: string, jobDescription?: string) =>
    postJson<AiFullPolishResponse>('/api/ai/generate-resume', {
      resume,
      targetRole,
      jobDescription,
    }),

  analyzeAts: (resume: ResumeData, jobDescription?: string, targetRole?: string) =>
    postJson<AtsAnalysisResult>('/api/ai/ats-analyze', {
      resume,
      jobDescription,
      targetRole,
    }),

  matchJobDescription: (resume: ResumeData, jobDescription: string) =>
    postJson<JobMatchResult>('/api/ai/match-job', {
      resume,
      jobDescription,
    }),

  checkGrammar: (resume: ResumeData) =>
    postJson<GrammarCheckResult>('/api/ai/grammar-check', { resume }),

  reviewResume: (resume: ResumeData, targetRole?: string) =>
    postJson<ResumeReviewResult>('/api/ai/review-resume', { resume, targetRole }),
};
