import React, { useState } from 'react';
import {
  Target,
  Loader2,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Info,
} from 'lucide-react';
import type { AtsAnalysisResult, ResumeData } from '../../types/resume';
import { aiClient } from '../../services/aiClient';

interface AtsAnalyzerPageProps {
  resumes: ResumeData[];
  initialResumeId: string | null;
  onScoreUpdated: (resumeId: string, score: number) => void;
  onEditResume: (resumeId: string) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, message?: string) => void;
}

const SAMPLE_JD = `Senior Full-Stack Software Engineer
We are seeking a Full-Stack Software Engineer to design, build, and scale customer-facing web platforms.
Key Responsibilities:
- Architect responsive front-end applications using React, TypeScript, and modern CSS frameworks.
- Design and maintain scalable REST/GraphQL APIs with Node.js, PostgreSQL, and Redis.
- Optimize database queries, implement CI/CD pipelines, and write automated tests (Playwright/Jest).
- Collaborate closely with product designers and mentor junior engineers.
Qualifications:
- 3+ years of experience with TypeScript, React, Node.js, and SQL databases.
- Experience with Docker, AWS or GCP cloud services, and web accessibility (WCAG).
- Strong communication, system design, and troubleshooting skills.`;

export const AtsAnalyzerPage: React.FC<AtsAnalyzerPageProps> = ({
  resumes,
  initialResumeId,
  onScoreUpdated,
  onEditResume,
  onNotify,
}) => {
  const [selectedId, setSelectedId] = useState<string>(
    initialResumeId || resumes[0]?.id || ''
  );
  const [targetRole, setTargetRole] = useState<string>(
    resumes.find((r) => r.id === (initialResumeId || resumes[0]?.id))?.targetRole || ''
  );
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AtsAnalysisResult | null>(null);

  const selectedResume = resumes.find((r) => r.id === selectedId) || resumes[0] || null;

  const handleSelectChange = (id: string) => {
    setSelectedId(id);
    const found = resumes.find((r) => r.id === id);
    setTargetRole(found?.targetRole || found?.personalInfo.professionalTitle || '');
    setResult(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!selectedResume) {
      setError('Create or select a resume before running ATS analysis.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await aiClient.analyzeAts(
        selectedResume,
        jobDescription.trim() || undefined,
        targetRole.trim() || selectedResume.personalInfo.professionalTitle
      );
      setResult(data);
      const bounded = Math.max(0, Math.min(100, Math.round(data.overallScore)));
      onScoreUpdated(selectedResume.id, bounded);
      onNotify('success', 'ATS analysis complete', `Estimated compatibility score: ${bounded}/100`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to complete ATS analysis.';
      setError(msg);
      onNotify('error', 'ATS analysis failed', msg);
    } finally {
      setLoading(false);
    }
  };

  const scoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600 dark:text-emerald-400';
    if (score >= 60) return 'text-amber-600 dark:text-amber-400';
    return 'text-rose-600 dark:text-rose-400';
  };

  const barColor = (score: number) => {
    if (score >= 80) return '#16A34A';
    if (score >= 60) return '#D97706';
    return '#DC2626';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          ATS Resume Analyzer
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Evaluate keyword relevance, section completeness, readability, and action verbs with
          Gemini AI.
        </p>
      </div>

      {/* Explicit Transparency Notice */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-start gap-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
        <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
        <p>
          <span className="font-semibold text-slate-900 dark:text-white">
            Estimated Compatibility Score:{' '}
          </span>
          Each employer configures its own Applicant Tracking System (ATS) and screening criteria.
          The 0–100 score below is an AI-generated diagnostic estimate to help you improve clarity
          and keyword alignment—not a guarantee of passing any specific company’s ATS.
        </p>
      </div>

      {/* Input Panel */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Select Resume to Analyze
            </label>
            <select
              value={selectedResume?.id || ''}
              onChange={(e) => handleSelectChange(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            >
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title} ({r.personalInfo.fullName || 'Unnamed'})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Target Job Title
            </label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Senior Frontend Engineer, Data Analyst"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Job Description (Recommended for exact skill & keyword gap detection)
            </label>
            <button
              type="button"
              onClick={() => setJobDescription(SAMPLE_JD)}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              Load sample job description
            </button>
          </div>
          <textarea
            rows={5}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the job posting requirements, responsibilities, and required skills here..."
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>

        {error && (
          <div className="rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 p-3.5 text-sm text-rose-700 dark:text-rose-300 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Powered by Google Gemini · Evaluates only the real text in your selected resume.
          </span>
          <button
            type="button"
            disabled={loading || !selectedResume}
            onClick={handleAnalyze}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Target className="w-4 h-4" />}
            {loading ? 'Analyzing Resume...' : 'Run ATS Analysis'}
          </button>
        </div>
      </div>

      {/* Results Display */}
      {result && (
        <div className="space-y-6">
          {/* Top Score + Sub-Scores */}
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Estimated ATS Compatibility Score
                </div>
                <div className="mt-4 flex items-baseline gap-2">
                  <span
                    className={`font-display text-5xl font-extrabold tabular-nums ${scoreColor(
                      result.overallScore
                    )}`}
                  >
                    {result.overallScore}
                  </span>
                  <span className="text-base text-slate-400 font-medium">/ 100</span>
                </div>
                <p className="mt-3 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {result.disclaimer}
                </p>
              </div>

              {selectedResume && (
                <button
                  type="button"
                  onClick={() => onEditResume(selectedResume.id)}
                  className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-blue-600 hover:opacity-90 text-white text-xs font-semibold transition-opacity"
                >
                  Open Resume in Editor to Improve
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="lg:col-span-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                Category Breakdown
              </h3>
              <div className="grid sm:grid-cols-2 gap-5">
                {(
                  [
                    ['Keyword Relevance', result.categoryScores.keywordRelevance],
                    ['Section Completeness', result.categoryScores.sectionCompleteness],
                    ['Readability & Formatting', result.categoryScores.readabilityFormatting],
                    ['Impact & Action Verbs', result.categoryScores.impactActionVerbs],
                  ] as const
                ).map(([label, score]) => (
                  <div key={label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-300">{label}</span>
                      <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">
                        {score}/100
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.max(0, Math.min(100, score))}%`,
                          backgroundColor: barColor(score),
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {result.readabilityNotes.length > 0 && (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Readability & Formatting Notes
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                    {result.readabilityNotes.map((note, i) => (
                      <li key={i}>{note}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Keywords Matched vs Missing */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                Matched Keywords ({result.matchedKeywords.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Relevant skills and terms already present in your resume.
              </p>
              <div className="mt-4 text-sm text-emerald-800 dark:text-emerald-300 leading-relaxed">
                {result.matchedKeywords.length > 0
                  ? result.matchedKeywords.join(' · ')
                  : 'No direct keyword matches identified yet.'}
              </div>
            </div>

            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                Missing Skills & Keywords ({result.missingSkills.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Only add items you genuinely have hands-on experience with—never list unverified skills.
              </p>
              <div className="mt-4 text-sm text-amber-800 dark:text-amber-300 leading-relaxed">
                {result.missingSkills.length > 0
                  ? result.missingSkills.join(' · ')
                  : 'No major missing keywords detected.'}
              </div>
            </div>
          </div>

          {/* Section Checks & Weak Action Verbs */}
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white mb-4">
                Resume Section Checks
              </h3>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {result.sectionChecks.map((chk, idx) => {
                  const status = chk.status.toLowerCase();
                  const Icon =
                    status === 'strong'
                      ? CheckCircle2
                      : status === 'missing'
                      ? AlertCircle
                      : AlertTriangle;
                  const tone =
                    status === 'strong'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : status === 'missing'
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-amber-600 dark:text-amber-400';
                  const statusLabel =
                    status === 'strong'
                      ? 'Strong'
                      : status === 'missing'
                      ? 'Missing'
                      : 'Needs work';

                  return (
                    <div key={idx} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${tone}`} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 text-sm">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {chk.section}
                          </span>
                          <span className={`text-xs font-medium ${tone}`}>{statusLabel}</span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                          {chk.note}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white mb-4">
                Weak Action Verbs Found
              </h3>
              {result.weakActionVerbs.length === 0 ? (
                <p className="text-sm text-emerald-700 dark:text-emerald-400">
                  Great work—your bullets already use clear, active verbs.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {result.weakActionVerbs.map((v, idx) => (
                    <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1">
                      <div className="text-sm">
                        <span className="line-through text-rose-600 dark:text-rose-400">
                          {v.original}
                        </span>
                        <span className="mx-2 text-slate-400">→</span>
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          {v.suggested}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{v.context}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Actionable Recommendations */}
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white mb-4">
              Prioritized Recommendations
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {result.recommendations.map((rec, idx) => (
                <div key={idx} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {rec.title}
                    </h4>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 capitalize">
                      {rec.priority} priority
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {rec.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
