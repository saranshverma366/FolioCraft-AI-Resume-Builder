import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ArrowRight } from 'lucide-react';
import type { AppPage } from '../../types/resume';

interface HelpPageProps {
  onNavigate: (page: AppPage) => void;
}

const FAQS = [
  {
    q: 'Does Gemini AI ever invent experience, companies, or skills?',
    a: 'No. Every AI prompt in FolioCraft enforces a strict non-fabrication policy. AI only improves phrasing, structure, grammar, and clarity using facts you enter. When suggesting relevant role skills or metrics, it clearly flags them so you can verify and include only what is true for you.',
  },
  {
    q: 'Is the exported PDF really ATS-friendly with selectable text?',
    a: 'Yes. FolioCraft generates vector A4 PDFs directly with selectable text, clean reading order, and automatic multi-page breaks—avoiding blurry screenshot PDFs that Applicant Tracking Systems struggle to parse. You can also use the Print button for native browser A4 printing.',
  },
  {
    q: 'How should I interpret the 0–100 ATS compatibility score?',
    a: 'Treat it as a diagnostic checklist rather than a pass/fail guarantee. Every company configures its ATS differently. Focus on closing real keyword gaps that match your genuine skills, replacing passive verbs with clear action verbs, and ensuring all core sections are complete.',
  },
  {
    q: 'Which template should students or freshers choose?',
    a: 'Start with the Fresher / Student template. It automatically positions Education, Skills, Academic Projects, and Internships at the top of Page 1 so recruiters see your strongest credentials immediately.',
  },
  {
    q: 'Where are my saved resumes stored?',
    a: 'Your resumes and preferences are saved automatically in your browser’s local storage. You can export a JSON backup at any time from Settings to transfer drafts to another device.',
  },
];

export const HelpPage: React.FC<HelpPageProps> = ({ onNavigate }) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Help & Support
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Practical tips for writing high-impact resumes, using Gemini AI tools responsibly, and
          exporting clean A4 PDFs.
        </p>
      </div>

      {/* Quick Guides */}
      <div className="grid md:grid-cols-3 gap-5">
        {[
          {
            title: '01. Bullet Point Formula',
            body: 'Pair a strong action verb + what you built or led + measurable result. Use the inline “Enhance Bullets” button inside Work Experience to refine rough notes.',
          },
          {
            title: '02. Tailoring Per Role',
            body: 'Duplicate your master resume in My Resumes, then use “Match JD” in the editor or the ATS Analyzer to align terminology truthfully for each job posting.',
          },
          {
            title: '03. Clean A4 Exports',
            body: 'Check the subtle Page 2 boundary guide in the live preview. Switch spacing to Compact if you want a tight 1-page resume, or let longer careers flow cleanly to 2 pages.',
          },
        ].map((g) => (
          <div
            key={g.title}
            className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5"
          >
            <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
              {g.title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
              {g.body}
            </p>
          </div>
        ))}
      </div>

      {/* FAQ Accordion */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
        <div className="px-6 py-4">
          <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h3>
        </div>
        {FAQS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={idx} className="px-6">
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full py-4 flex items-center justify-between gap-4 text-left"
              >
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                  {item.q}
                </span>
                {isOpen ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </button>
              {isOpen && (
                <p className="pb-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.a}
                </p>
              )}
            </div>
          );
        })}
      </section>

      {/* Quick Shortcuts */}
      <div className="rounded-xl bg-slate-900 text-white p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-bold text-base">Need to test your current draft?</h3>
          <p className="text-xs text-slate-300 mt-1">
            Run a full ATS compatibility check or switch back to the live split-screen editor.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('ats-analyzer')}
            className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            ATS Analyzer
          </button>
          <button
            type="button"
            onClick={() => onNavigate('editor')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Open Editor
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
