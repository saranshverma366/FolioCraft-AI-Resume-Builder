import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Printer,
  Wand2,
  Briefcase,
  SpellCheck,
  ClipboardCheck,
  ZoomIn,
  ZoomOut,
  Eye,
  Pencil,
  Palette,
  Save,
} from 'lucide-react';
import type { ResumeData } from '../../types/resume';
import { calculateCompletion } from '../../data/sampleResumes';
import { exportResumeToPdf } from '../../utils/pdfExport';
import { ResumeRenderer } from '../templates/ResumeRenderer';
import { EditorSections, type EditorStepId } from '../editor/EditorSections';
import { AiToolboxModal, type AiToolTab } from '../editor/AiToolboxModal';

interface ResumeEditorPageProps {
  resume: ResumeData;
  showPageBreakGuide: boolean;
  onUpdateResume: (updater: (prev: ResumeData) => ResumeData) => void;
  onManualSave: () => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, message?: string) => void;
}

const STEPS: { id: EditorStepId; label: string; shortLabel: string }[] = [
  { id: 'personal', label: '1. Personal', shortLabel: 'Personal' },
  { id: 'summary', label: '2. Summary', shortLabel: 'Summary' },
  { id: 'education', label: '3. Education', shortLabel: 'Education' },
  { id: 'experience', label: '4. Experience', shortLabel: 'Experience' },
  { id: 'projects', label: '5. Projects', shortLabel: 'Projects' },
  { id: 'skills', label: '6. Skills', shortLabel: 'Skills' },
  { id: 'certifications', label: '7. Certs & Awards', shortLabel: 'Certs' },
  { id: 'additional', label: '8. Additional', shortLabel: 'More' },
  { id: 'design', label: 'Design', shortLabel: 'Design' },
];

export const ResumeEditorPage: React.FC<ResumeEditorPageProps> = ({
  resume,
  showPageBreakGuide,
  onUpdateResume,
  onManualSave,
  onNotify,
}) => {
  const [step, setStep] = useState<EditorStepId>('personal');
  const [mobilePane, setMobilePane] = useState<'edit' | 'preview'>('edit');
  const [zoom, setZoom] = useState(0.72);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiInitialTab, setAiInitialTab] = useState<AiToolTab>('polish');

  const currentIdx = STEPS.findIndex((s) => s.id === step);
  const completion = calculateCompletion(resume);

  const openAiTool = (tab: AiToolTab) => {
    setAiInitialTab(tab);
    setAiModalOpen(true);
  };

  const handleDownloadPdf = () => {
    try {
      exportResumeToPdf(resume);
      onNotify('success', 'PDF downloaded', 'Exported selectable-text A4 PDF.');
    } catch {
      onNotify('error', 'Export failed', 'Could not generate the PDF file.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      {/* Editor Sub-Toolbar */}
      <div className="no-print border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
        {/* AI Quick Actions */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            type="button"
            onClick={() => openAiTool('polish')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Wand2 className="w-3.5 h-3.5" />
            AI Polish
          </button>
          <button
            type="button"
            onClick={() => openAiTool('match')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <Briefcase className="w-3.5 h-3.5" />
            Match JD
          </button>
          <button
            type="button"
            onClick={() => openAiTool('grammar')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <SpellCheck className="w-3.5 h-3.5" />
            Grammar
          </button>
          <button
            type="button"
            onClick={() => openAiTool('review')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            Review
          </button>
        </div>

        {/* Right Controls: Mobile Pane Switch + Save + Print + PDF */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Mobile Edit/Preview toggle */}
          <div className="xl:hidden flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setMobilePane('edit')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold ${
                mobilePane === 'edit'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Pencil className="w-3 h-3" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => setMobilePane('preview')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold ${
                mobilePane === 'preview'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Eye className="w-3 h-3" />
              Preview
            </button>
          </div>

          <button
            type="button"
            onClick={onManualSave}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium whitespace-nowrap"
          >
            <Save className="w-3.5 h-3.5" />
            Save
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Download PDF
          </button>
        </div>
      </div>

      {/* Split-Screen Workspace */}
      <div className="flex-1 min-h-0 grid xl:grid-cols-12">
        {/* LEFT PANE: Multi-Step Resume Form */}
        <div
          className={`no-print xl:col-span-6 flex flex-col min-h-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 ${
            mobilePane === 'preview' ? 'hidden xl:flex' : 'flex'
          }`}
        >
          {/* Stepper Tabs & Completion */}
          <div className="px-4 sm:px-6 pt-3 pb-3 border-b border-slate-200 dark:border-slate-800 space-y-2.5 shrink-0">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>
                Section {currentIdx + 1} of {STEPS.length}
              </span>
              <span className="font-mono-tabular font-semibold text-slate-700 dark:text-slate-300">
                {completion.percentage}% complete
              </span>
            </div>
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              {STEPS.map((s) => {
                const active = s.id === step;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStep(s.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-slate-900 dark:bg-blue-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {s.id === 'design' && <Palette className="w-3 h-3" />}
                    {s.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Form Body */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5">
            <EditorSections
              step={step}
              resume={resume}
              onChange={onUpdateResume}
              onNotify={onNotify}
            />
          </div>

          {/* Step Footer Navigation */}
          <div className="px-4 sm:px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 flex items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              disabled={currentIdx <= 0}
              onClick={() => setStep(STEPS[currentIdx - 1].id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-40 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Previous
            </button>

            <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline">
              Changes update preview automatically
            </span>

            <button
              type="button"
              disabled={currentIdx >= STEPS.length - 1}
              onClick={() => setStep(STEPS[currentIdx + 1].id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-blue-600 disabled:opacity-40 text-white text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              Next Section
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* RIGHT PANE: Real-Time A4 Resume Preview */}
        <div
          className={`xl:col-span-6 flex flex-col min-h-0 bg-slate-100 dark:bg-slate-950 ${
            mobilePane === 'edit' ? 'hidden xl:flex' : 'flex'
          }`}
        >
          {/* Preview Controls Bar */}
          <div className="no-print px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 flex items-center justify-between gap-3 text-xs shrink-0">
            <div className="text-slate-600 dark:text-slate-400">
              Live Preview · A4 Portrait (210 × 297 mm)
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.45, Number((z - 0.08).toFixed(2))))}
                aria-label="Zoom out preview"
                className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono-tabular w-11 text-center text-slate-700 dark:text-slate-300">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.05, Number((z + 0.08).toFixed(2))))}
                aria-label="Zoom in preview"
                className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Scrollable Scaled A4 Paper Stage */}
          <div className="flex-1 overflow-auto p-6 flex justify-center items-start">
            <div
              className="print-only-container origin-top shadow-xl ring-1 ring-slate-900/10 bg-white transition-transform duration-150"
              style={{
                transform: `scale(${zoom})`,
                marginBottom: `${Math.round(1123 * (zoom - 1))}px`,
              }}
            >
              <ResumeRenderer resume={resume} showPageBreakGuide={showPageBreakGuide} />
            </div>
          </div>
        </div>
      </div>

      {/* Gemini AI Workbench Modal */}
      <AiToolboxModal
        open={aiModalOpen}
        initialTab={aiInitialTab}
        resume={resume}
        onClose={() => setAiModalOpen(false)}
        onUpdateResume={onUpdateResume}
        onNotify={onNotify}
      />
    </div>
  );
};
