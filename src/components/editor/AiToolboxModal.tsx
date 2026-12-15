import React, { useState } from 'react';
import {
  X,
  Wand2,
  Briefcase,
  SpellCheck,
  ClipboardCheck,
  Loader2,
  AlertTriangle,
  Check,
} from 'lucide-react';
import type {
  AiFullPolishResponse,
  GrammarCheckResult,
  JobMatchResult,
  ResumeData,
  ResumeReviewResult,
} from '../../types/resume';
import { aiClient } from '../../services/aiClient';

export type AiToolTab = 'polish' | 'match' | 'grammar' | 'review';

interface AiToolboxModalProps {
  open: boolean;
  initialTab: AiToolTab;
  resume: ResumeData;
  onClose: () => void;
  onUpdateResume: (updater: (prev: ResumeData) => ResumeData) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, message?: string) => void;
}

export const AiToolboxModal: React.FC<AiToolboxModalProps> = ({
  open,
  initialTab,
  resume,
  onClose,
  onUpdateResume,
  onNotify,
}) => {
  const [tab, setTab] = useState<AiToolTab>(initialTab);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Inputs
  const [jobDescription, setJobDescription] = useState('');

  // Results
  const [polishResult, setPolishResult] = useState<AiFullPolishResponse | null>(null);
  const [matchResult, setMatchResult] = useState<JobMatchResult | null>(null);
  const [grammarResult, setGrammarResult] = useState<GrammarCheckResult | null>(null);
  const [reviewResult, setReviewResult] = useState<ResumeReviewResult | null>(null);
  const [appliedFixes, setAppliedFixes] = useState<Record<number, boolean>>({});

  React.useEffect(() => {
    if (open) {
      setTab(initialTab);
      setError(null);
    }
  }, [open, initialTab]);

  if (!open) return null;

  const runPolish = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await aiClient.generateFullPolish(
        resume,
        resume.targetRole || resume.personalInfo.professionalTitle,
        jobDescription.trim() || undefined
      );
      setPolishResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate AI improvements.');
    } finally {
      setLoading(false);
    }
  };

  const applyPolish = () => {
    if (!polishResult) return;
    onUpdateResume((prev) => ({
      ...prev,
      summary: polishResult.summary || prev.summary,
      workExperience: prev.workExperience.map((exp) => {
        const match = polishResult.workExperience.find((u) => u.id === exp.id);
        if (!match) return exp;
        return {
          ...exp,
          responsibilities: match.responsibilities.length ? match.responsibilities : exp.responsibilities,
          achievements: match.achievements.length ? match.achievements : exp.achievements,
        };
      }),
      projects: prev.projects.map((proj) => {
        const match = polishResult.projects.find((u) => u.id === proj.id);
        if (!match) return proj;
        return {
          ...proj,
          description: match.description || proj.description,
          keyContributions: match.keyContributions.length ? match.keyContributions : proj.keyContributions,
        };
      }),
    }));
    onNotify('success', 'AI improvements applied', 'Review any [Verify] notes and adjust to match exact metrics.');
    onClose();
  };

  const runJobMatch = async () => {
    if (jobDescription.trim().length < 20) {
      setError('Please paste a job description (at least 20 characters).');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await aiClient.matchJobDescription(resume, jobDescription);
      setMatchResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to tailor resume to job description.');
    } finally {
      setLoading(false);
    }
  };

  const applyJobMatch = () => {
    if (!matchResult) return;
    onUpdateResume((prev) => ({
      ...prev,
      summary: matchResult.tailoredSummary || prev.summary,
      workExperience: prev.workExperience.map((exp) => {
        const updated = matchResult.tailoredExperienceUpdates.find((u) => u.id === exp.id);
        if (!updated) return exp;
        return {
          ...exp,
          responsibilities: updated.responsibilities.length ? updated.responsibilities : exp.responsibilities,
          achievements: updated.achievements.length ? updated.achievements : exp.achievements,
        };
      }),
    }));
    onNotify('success', 'Resume tailored to job description', 'Summary and experience wording updated truthfully.');
    onClose();
  };

  const runGrammarCheck = async () => {
    setLoading(true);
    setError(null);
    setAppliedFixes({});
    try {
      const res = await aiClient.checkGrammar(resume);
      setGrammarResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to run grammar check.');
    } finally {
      setLoading(false);
    }
  };

  const applyGrammarFix = (idx: number, original: string, corrected: string) => {
    if (!original.trim()) return;
    onUpdateResume((prev) => {
      const replaceInStr = (s: string) => (s.includes(original) ? s.replace(original, corrected) : s);
      return {
        ...prev,
        summary: replaceInStr(prev.summary),
        workExperience: prev.workExperience.map((w) => ({
          ...w,
          responsibilities: w.responsibilities.map(replaceInStr),
          achievements: w.achievements.map(replaceInStr),
        })),
        projects: prev.projects.map((p) => ({
          ...p,
          description: replaceInStr(p.description),
          keyContributions: p.keyContributions.map(replaceInStr),
        })),
        achievements: prev.achievements.map(replaceInStr),
        additional: {
          ...prev.additional,
          internships: prev.additional.internships.map((i) => ({
            ...i,
            highlights: replaceInStr(i.highlights),
          })),
          volunteer: prev.additional.volunteer.map((v) => ({
            ...v,
            description: replaceInStr(v.description),
          })),
        },
      };
    });
    setAppliedFixes((prev) => ({ ...prev, [idx]: true }));
    onNotify('success', 'Correction applied');
  };

  const runReview = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await aiClient.reviewResume(
        resume,
        resume.targetRole || resume.personalInfo.professionalTitle
      );
      setReviewResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to run resume review.');
    } finally {
      setLoading(false);
    }
  };

  const tabs: { id: AiToolTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'polish', label: 'AI Resume Polish', icon: Wand2 },
    { id: 'match', label: 'Job Match', icon: Briefcase },
    { id: 'grammar', label: 'Grammar Check', icon: SpellCheck },
    { id: 'review', label: 'Resume Review', icon: ClipboardCheck },
  ];

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
      <div className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              Gemini AI Resume Assistant
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Improves wording and structure strictly from your real information—never invents credentials.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI assistant"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tool Selector Tabs */}
        <div className="px-6 pt-3 pb-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 shrink-0">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTab(t.id);
                    setError(null);
                  }}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {error && (
            <div className="rounded-lg border border-rose-200 dark:border-rose-900/70 bg-rose-50 dark:bg-rose-950/30 p-3.5 text-sm text-rose-700 dark:text-rose-300 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* TAB 1: FULL RESUME POLISH */}
          {tab === 'polish' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Generate a complete, ATS-friendly polish of your professional summary, work
                experience bullets, and project descriptions using the facts you entered.
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Optional Job Description Context
                </label>
                <textarea
                  rows={3}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Optionally paste a target job description to emphasize relevant experience..."
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                />
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={runPolish}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                {loading ? 'Polishing Resume...' : 'Generate Complete Resume Polish'}
              </button>

              {polishResult && (
                <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Polished Summary
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-800 dark:text-slate-200 leading-relaxed bg-slate-50 dark:bg-slate-950 rounded-lg p-3.5 border border-slate-200 dark:border-slate-800">
                      {polishResult.summary}
                    </p>
                  </div>

                  {polishResult.changesSummary.length > 0 && (
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Key Improvements
                      </h3>
                      <ul className="mt-1.5 list-disc pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                        {polishResult.changesSummary.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {polishResult.verificationNotes.length > 0 && (
                    <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 p-3.5 text-xs text-amber-900 dark:text-amber-200 space-y-1">
                      <div className="font-semibold">Items requiring your verification:</div>
                      <ul className="list-disc pl-4 space-y-0.5">
                        {polishResult.verificationNotes.map((note, i) => (
                          <li key={i}>{note}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={applyPolish}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
                    >
                      <Check className="w-4 h-4" />
                      Apply Improvements to Resume
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: JOB DESCRIPTION MATCH */}
          {tab === 'match' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Paste a job description below. Gemini will align your existing summary and
                experience bullets to the role’s terminology and highlight genuine skill gaps.
              </p>
              <textarea
                rows={5}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the full job description here (responsibilities, qualifications, tech stack)..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              />
              <button
                type="button"
                disabled={loading}
                onClick={runJobMatch}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Briefcase className="w-4 h-4" />}
                {loading ? 'Tailoring Resume...' : 'Tailor to Job Description'}
              </button>

              {matchResult && (
                <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      Estimated Role Alignment
                    </span>
                    <span className="font-mono-tabular text-lg font-bold text-blue-600 dark:text-blue-400">
                      {matchResult.matchPercentage}%
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Tailored Summary
                    </h4>
                    <p className="mt-1.5 text-sm text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 leading-relaxed">
                      {matchResult.tailoredSummary}
                    </p>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400 mb-1.5">
                        Strong Alignment
                      </h4>
                      <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                        {matchResult.alignedStrengths.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400 mb-1.5">
                        Gaps to Verify (Do not fabricate)
                      </h4>
                      <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                        {matchResult.genuineGaps.map((g, i) => (
                          <li key={i}>{g}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {matchResult.keywordSuggestionsToVerify.length > 0 && (
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Keywords from JD (add only if applicable):{' '}
                      </span>
                      {matchResult.keywordSuggestionsToVerify.join(' · ')}
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={applyJobMatch}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
                    >
                      <Check className="w-4 h-4" />
                      Apply Tailored Wording
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: GRAMMAR CHECK */}
          {tab === 'grammar' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Scan your entire resume for grammar, spelling, punctuation, and verb-tense
                consistency. Apply individual corrections with a single click.
              </p>
              <button
                type="button"
                disabled={loading}
                onClick={runGrammarCheck}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <SpellCheck className="w-4 h-4" />}
                {loading ? 'Scanning Resume...' : 'Run Grammar & Tense Audit'}
              </button>

              {grammarResult && (
                <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {grammarResult.overallAssessment}
                  </p>
                  {grammarResult.issues.length === 0 ? (
                    <div className="rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 p-4 text-sm text-emerald-800 dark:text-emerald-300">
                      No grammar or spelling issues detected in your current draft.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {grammarResult.issues.map((issue, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              {issue.section}
                            </span>
                            <span>{issue.reason}</span>
                          </div>
                          <div className="text-xs text-rose-700 dark:text-rose-400 line-through">
                            {issue.original}
                          </div>
                          <div className="text-sm text-emerald-700 dark:text-emerald-300 font-medium">
                            {issue.corrected}
                          </div>
                          <div className="pt-1 flex justify-end">
                            <button
                              type="button"
                              disabled={Boolean(appliedFixes[idx])}
                              onClick={() => applyGrammarFix(idx, issue.original, issue.corrected)}
                              className="px-3 py-1.5 rounded-md bg-slate-900 dark:bg-blue-600 disabled:bg-emerald-600 text-white text-xs font-semibold transition-colors"
                            >
                              {appliedFixes[idx] ? 'Applied' : 'Apply Fix'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: RESUME REVIEW */}
          {tab === 'review' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Receive an honest recruiter-style critique identifying missing sections, weak
                descriptions, redundant items, and structural improvements.
              </p>
              <button
                type="button"
                disabled={loading}
                onClick={runReview}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ClipboardCheck className="w-4 h-4" />}
                {loading ? 'Reviewing Resume...' : 'Run Full Resume Review'}
              </button>

              {reviewResult && (
                <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-sm">
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 text-slate-800 dark:text-slate-200 leading-relaxed">
                    {reviewResult.executiveVerdict}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400 mb-1.5">
                        Strengths
                      </h4>
                      <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                        {reviewResult.strengths.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400 mb-1.5">
                        Missing or Sparse Sections
                      </h4>
                      <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                        {reviewResult.missingSections.length ? (
                          reviewResult.missingSections.map((m, i) => <li key={i}>{m}</li>)
                        ) : (
                          <li>All core sections are populated.</li>
                        )}
                      </ul>
                    </div>
                  </div>

                  {reviewResult.weakDescriptions.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">
                        Weak Descriptions to Strengthen
                      </h4>
                      <div className="space-y-2.5">
                        {reviewResult.weakDescriptions.map((w, i) => (
                          <div
                            key={i}
                            className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1"
                          >
                            <div className="font-semibold text-slate-700 dark:text-slate-300">
                              {w.section}
                            </div>
                            <div className="text-slate-500 dark:text-slate-400 italic">
                              “{w.excerpt}”
                            </div>
                            <div className="text-slate-800 dark:text-slate-200">{w.suggestion}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {reviewResult.formattingAndStructure.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1.5">
                        Formatting & Structure Notes
                      </h4>
                      <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                        {reviewResult.formattingAndStructure.map((f, i) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
