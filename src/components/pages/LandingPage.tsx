import React, { useState } from 'react';
import { ArrowRight, Check, FileText, Sun, Moon } from 'lucide-react';
import type { AppPage, TemplateId } from '../../types/resume';
import { SAMPLE_RESUMES, TEMPLATE_METADATA } from '../../data/sampleResumes';
import { ResumeRenderer } from '../templates/ResumeRenderer';

interface LandingPageProps {
  onNavigate: (page: AppPage) => void;
  onStartWithTemplate: (templateId: TemplateId) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const SAMPLE_TESTIMONIALS = [
  {
    name: 'Priya Nair',
    role: 'Backend Software Engineer',
    org: 'Cloud Logistics Sector',
    avatar: '/src/assets/images/avatar_sample_priya_1797235342482.jpg',
    quote:
      'Rewriting my internship and project bullets without exaggerating my experience made my resume noticeably clearer. The ATS keyword check immediately showed three core terms from the posting I already knew but forgot to list.',
    outcome: 'Interview callbacks increased from 1 to 5 in 3 weeks',
  },
  {
    name: 'Marcus Bell',
    role: 'Senior Product Manager',
    org: 'B2B FinTech',
    avatar: '/src/assets/images/avatar_sample_marcus_1797235345023.jpg',
    quote:
      'Having the live A4 preview right beside the form eliminated the usual formatting guesswork. Switching from Modern Professional to Corporate took one click, and the exported PDF kept selectable text across two clean pages.',
    outcome: 'Cut role-tailoring time from 90 minutes to 15 minutes',
  },
  {
    name: 'Elena Kovacs',
    role: 'Computer Science Graduate',
    org: 'Entry-Level Engineering',
    avatar: '/src/assets/images/avatar_sample_elena_1797235345536.jpg',
    quote:
      'The Fresher template put my degree, capstone projects, and GitHub links front and center. The grammar and tense review caught subtle inconsistencies across my volunteer work and summer internship.',
    outcome: 'Finalized first ATS-ready resume in one afternoon',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigate,
  onStartWithTemplate,
  theme,
  onToggleTheme,
}) => {
  const [heroImgError, setHeroImgError] = useState(false);
  const [avatarErrors, setAvatarErrors] = useState<Record<string, boolean>>({});
  const previewBase = SAMPLE_RESUMES[0];

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            FolioCraft
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#features"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#templates"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Templates
            </a>
            <button
              type="button"
              onClick={() => onNavigate('ats-analyzer')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              ATS Analyzer
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="max-w-7xl mx-auto px-6 pt-14 pb-20 lg:pt-20 lg:pb-24">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400 mb-4">
              AI-assisted resume studio · Truthful editing · Selectable A4 PDF
            </p>
            <h1
              className="font-display font-bold tracking-tight text-slate-900 dark:text-white leading-[1.08]"
              style={{
                fontSize: 'clamp(2.25rem, 4vw, 3.6rem)',
                textWrap: 'balance',
              }}
            >
              Build Your Career. One Resume at a Time.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              Create professional, ATS-friendly resumes with the power of AI. Draft in a live
              split-screen editor, match real job descriptions honestly without invented credentials,
              and download print-ready A4 PDFs.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('templates')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Explore Templates
              </button>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
              <span>5 customizable templates</span>
              <span aria-hidden="true">·</span>
              <span>Real Gemini AI editing</span>
              <span aria-hidden="true">·</span>
              <span>Zero fabricated credentials</span>
              <span aria-hidden="true">·</span>
              <span>Multi-page A4 PDF export</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 relative">
              {!heroImgError ? (
                <img
                  src="/src/assets/images/hero_resume_workspace_1797235342401.jpg"
                  alt="Modern desk showing a laptop and printed minimalist A4 resume"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-900 dark:to-slate-800">
                  <FileText className="w-10 h-10 text-blue-600 mb-3" />
                  <p className="font-display font-semibold text-slate-800 dark:text-slate-200">
                    Live Split-Screen Resume Workspace
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights — Asymmetric Bento Grid */}
      <section
        id="features"
        className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 py-20"
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Built for accuracy, readability, and real hiring pipelines
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300 leading-relaxed">
              Every tool focuses on presenting your actual work clearly—never inventing fake roles,
              degrees, or unverified claims.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-7 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-2">
                  Gemini AI Writing Suite
                </p>
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Strengthen wording while keeping every fact 100% yours
                </h3>
                <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                  Generate professional summaries, sharpen raw job notes into achievement-oriented
                  bullet points, polish project descriptions, check tense and grammar, and get
                  honest role-based skill suggestions clearly flagged for your verification.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 grid sm:grid-cols-3 gap-4 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                  <span>Bullet point enhancer with action verbs</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                  <span>One-click grammar & tense audit</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                  <span>Full recruiter-style resume review</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-7 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-2">
                  ATS Compatibility Analyzer
                </p>
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Score & tailor against any job description
                </h3>
                <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Paste a target posting to see estimated ATS compatibility (0–100), missing
                  keywords, weak action verbs, and prioritized fixes.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('ats-analyzer')}
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Open ATS Analyzer
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-7">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                Real-Time Split Editor
              </p>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Instant A4 live preview as you type
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Edit all 8 structured resume sections on the left while watching spacing, accent
                colors, fonts, and page boundaries update live on the right.
              </p>
            </div>

            <div className="md:col-span-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                  Selectable-Text PDF Engine
                </p>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Clean multi-page A4 exports that parsers can actually read
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                  Unlike rasterized screenshot PDFs, FolioCraft exports crisp vector A4 documents
                  with real selectable text, automatic page breaks, and a direct Print option.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('editor')}
                className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0 transition-colors"
              >
                Try the Editor
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-20">
        <div className="max-w-2xl mb-12">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            How it works
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            From raw career notes to a tailored, submission-ready PDF in three focused steps.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              step: '01. Enter your real details',
              body: 'Fill in personal details, education, experience, projects, skills, and certifications—or start from an included sample resume and customize it.',
            },
            {
              step: '02. Refine with Gemini AI & ATS Check',
              body: 'Use targeted AI tools to tighten bullet points, generate your summary, check grammar, and measure keyword alignment against a pasted job description.',
            },
            {
              step: '03. Style & export A4 PDF',
              body: 'Switch across 5 layouts, adjust accent color, typography, and spacing in real time, then download a clean multi-page selectable-text PDF.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="pt-6 border-t border-slate-200 dark:border-slate-800"
            >
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {item.step}
              </h3>
              <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Resume Template Previews */}
      <section
        id="templates"
        className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 py-20"
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Five templates designed for every career stage
              </h2>
              <p className="mt-2.5 text-slate-600 dark:text-slate-300">
                Switch templates at any point without re-entering a single word.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('templates')}
              className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              Compare all 5 templates
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {TEMPLATE_METADATA.map((tpl) => {
              const sampleForCard = {
                ...(tpl.id === 'fresher' ? SAMPLE_RESUMES[1] : previewBase),
                style: {
                  ...previewBase.style,
                  templateId: tpl.id,
                  accentColor:
                    tpl.id === 'corporate'
                      ? '#0F172A'
                      : tpl.id === 'creative'
                      ? '#4F46E5'
                      : tpl.id === 'fresher'
                      ? '#059669'
                      : '#2563EB',
                },
              };

              return (
                <div
                  key={tpl.id}
                  className="group rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col hover:border-blue-500/60 transition-colors"
                >
                  <div className="relative h-64 bg-slate-100 dark:bg-slate-950 overflow-hidden border-b border-slate-200 dark:border-slate-800">
                    <div
                      className="origin-top-left pointer-events-none select-none shadow-sm"
                      style={{
                        transform: 'scale(0.285)',
                        width: '794px',
                        position: 'absolute',
                        top: '12px',
                        left: '50%',
                        marginLeft: '-113px',
                      }}
                    >
                      <ResumeRenderer resume={sampleForCard} />
                    </div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{tpl.category}</p>
                      <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white mt-0.5">
                        {tpl.name}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                        {tpl.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onStartWithTemplate(tpl.id)}
                      className="mt-4 w-full py-2 px-3 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-800 dark:text-slate-100 text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      Use Template
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sample Testimonials */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            Illustrative Sample Testimonials
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            How job seekers use FolioCraft
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            The examples below are sample user stories illustrating typical workflows for students,
            engineers, and experienced professionals.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {SAMPLE_TESTIMONIALS.map((t) => (
            <article
              key={t.name}
              className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between"
            >
              <div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  “{t.quote}”
                </p>
                <p className="mt-4 text-xs font-semibold text-blue-700 dark:text-blue-400">
                  Sample outcome: {t.outcome}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
                {!avatarErrors[t.name] ? (
                  <img
                    src={t.avatar}
                    alt={`Sample portrait of ${t.name}`}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarErrors((prev) => ({ ...prev, [t.name]: true }))}
                    className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center font-semibold text-sm shrink-0">
                    {t.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {t.name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {t.role} · {t.org}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Conversion Banner */}
      <section className="max-w-7xl mx-auto px-6 pb-20">
        <div className="rounded-2xl bg-slate-900 dark:bg-slate-900 border border-slate-800 px-8 py-12 sm:px-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Ready to craft your next resume?
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-300">
              Start with an interactive sample or a clean slate. Your drafts stay saved right in
              your workspace.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            Open Resume Dashboard
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-sm text-slate-500 dark:text-slate-400">
          <div>
            <span className="font-display font-bold text-slate-900 dark:text-white">FolioCraft</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>AI Resume Builder</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => onNavigate('templates')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Templates
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ats-analyzer')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              ATS Analyzer
            </button>
            <button
              type="button"
              onClick={() => onNavigate('help')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Help & Support
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white transition-colors"
              aria-label="Toggle color theme"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
