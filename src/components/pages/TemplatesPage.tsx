import React, { useState } from 'react';
import { Check, Eye, X, FilePlus2, ArrowRight } from 'lucide-react';
import type { FontStyleId, ResumeData, TemplateId } from '../../types/resume';
import {
  ACCENT_COLORS,
  FONT_OPTIONS,
  SAMPLE_RESUMES,
  TEMPLATE_METADATA,
} from '../../data/sampleResumes';
import { ResumeRenderer } from '../templates/ResumeRenderer';

interface TemplatesPageProps {
  resumes: ResumeData[];
  activeResumeId: string | null;
  onApplyToActive: (templateId: TemplateId, accentColor: string, fontStyle: FontStyleId) => void;
  onCreateWithTemplate: (templateId: TemplateId, accentColor: string, fontStyle: FontStyleId) => void;
}

export const TemplatesPage: React.FC<TemplatesPageProps> = ({
  resumes,
  activeResumeId,
  onApplyToActive,
  onCreateWithTemplate,
}) => {
  const [previewAccent, setPreviewAccent] = useState('#2563EB');
  const [previewFont, setPreviewFont] = useState<FontStyleId>('sans');
  const [previewResumeId, setPreviewResumeId] = useState<string>(
    activeResumeId || resumes[0]?.id || 'sample'
  );
  const [inspectedTemplate, setInspectedTemplate] = useState<TemplateId | null>(null);

  const activeResume = resumes.find((r) => r.id === activeResumeId) || null;
  const previewSource =
    resumes.find((r) => r.id === previewResumeId) || SAMPLE_RESUMES[0];

  const buildPreviewData = (templateId: TemplateId): ResumeData => {
    const base =
      previewResumeId === 'sample' && templateId === 'fresher'
        ? SAMPLE_RESUMES[1]
        : previewSource;
    return {
      ...base,
      style: {
        ...base.style,
        templateId,
        accentColor: previewAccent,
        fontStyle: previewFont,
      },
    };
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Resume Templates
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Preview all five ATS-friendly layouts live with your own data, custom accent color, and
            typography.
          </p>
        </div>

        {/* Live Style Controls */}
        <div className="flex flex-wrap items-center gap-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Preview:</span>
            <select
              value={previewResumeId}
              onChange={(e) => setPreviewResumeId(e.target.value)}
              className="text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 px-2.5 py-1.5"
            >
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title}
                </option>
              ))}
              <option value="sample">Built-in Sample</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">Accent:</span>
            {ACCENT_COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => setPreviewAccent(c.value)}
                title={c.name}
                aria-label={`Preview accent ${c.name}`}
                className={`w-6 h-6 rounded-md flex items-center justify-center transition-transform ${
                  previewAccent === c.value ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900 scale-105' : ''
                }`}
                style={{ backgroundColor: c.value }}
              >
                {previewAccent === c.value && <Check className="w-3.5 h-3.5 text-white" />}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Font:</span>
            <select
              value={previewFont}
              onChange={(e) => setPreviewFont(e.target.value as FontStyleId)}
              className="text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 px-2.5 py-1.5"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {TEMPLATE_METADATA.map((tpl) => {
          const previewData = buildPreviewData(tpl.id);
          const isCurrent = activeResume?.style.templateId === tpl.id;

          return (
            <div
              key={tpl.id}
              className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col hover:border-blue-500/60 transition-colors"
            >
              <div className="relative h-80 bg-slate-100 dark:bg-slate-950 overflow-hidden border-b border-slate-200 dark:border-slate-800 group">
                <div
                  className="origin-top-left pointer-events-none select-none shadow-sm"
                  style={{
                    transform: 'scale(0.38)',
                    width: '794px',
                    position: 'absolute',
                    top: '14px',
                    left: '50%',
                    marginLeft: '-151px',
                  }}
                >
                  <ResumeRenderer resume={previewData} />
                </div>

                <button
                  type="button"
                  onClick={() => setInspectedTemplate(tpl.id)}
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-900 text-white text-xs font-medium transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Inspect Full Page
                </button>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{tpl.category}</span>
                    {isCurrent && (
                      <span className="font-semibold text-blue-600 dark:text-blue-400">
                        Active on current resume
                      </span>
                    )}
                  </div>
                  <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white mt-0.5">
                    {tpl.name}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {tpl.description}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                    Best for: {tpl.bestFor}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  {activeResume && (
                    <button
                      type="button"
                      onClick={() => onApplyToActive(tpl.id, previewAccent, previewFont)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      Apply to Active
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onCreateWithTemplate(tpl.id, previewAccent, previewFont)}
                    className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      activeResume
                        ? 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                        : 'w-full bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    <FilePlus2 className="w-3.5 h-3.5" />
                    New Resume
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full-Size Inspection Modal */}
      {inspectedTemplate && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-4xl max-h-[92vh] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 shrink-0">
              <div>
                <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                  {TEMPLATE_METADATA.find((t) => t.id === inspectedTemplate)?.name} — Full Preview
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  A4 aspect ratio preview with your chosen accent and font.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onCreateWithTemplate(inspectedTemplate, previewAccent, previewFont);
                    setInspectedTemplate(null);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                >
                  Use This Template
                </button>
                <button
                  type="button"
                  onClick={() => setInspectedTemplate(null)}
                  aria-label="Close preview"
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-slate-100 dark:bg-slate-950 p-6 flex justify-center">
              <div className="shadow-xl bg-white h-fit">
                <ResumeRenderer resume={buildPreviewData(inspectedTemplate)} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
