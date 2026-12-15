import React, { useMemo, useState } from 'react';
import {
  FilePlus2,
  Pencil,
  Copy,
  Trash2,
  Download,
  Target,
  Search,
  FileText,
  ArrowUpRight,
} from 'lucide-react';
import type { ResumeData, TemplateId } from '../../types/resume';
import { calculateCompletion, TEMPLATE_METADATA } from '../../data/sampleResumes';
import { formatRelativeDate } from '../../utils/storage';
import { exportResumeToPdf } from '../../utils/pdfExport';
import { ResumeRenderer } from '../templates/ResumeRenderer';

interface DashboardPageProps {
  mode: 'dashboard' | 'my-resumes';
  resumes: ResumeData[];
  onCreateNew: () => void;
  onEdit: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onAnalyzeAts: (id: string) => void;
  onOpenTemplates: () => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, message?: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  mode,
  resumes,
  onCreateNew,
  onEdit,
  onDuplicate,
  onDelete,
  onAnalyzeAts,
  onOpenTemplates,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [templateFilter, setTemplateFilter] = useState<'all' | TemplateId>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const completions = resumes.map((r) => calculateCompletion(r).percentage);
    const avgCompletion = completions.length
      ? Math.round(completions.reduce((a, b) => a + b, 0) / completions.length)
      : 0;
    const scored = resumes.filter((r) => typeof r.lastAtsScore === 'number');
    const avgAts = scored.length
      ? Math.round(scored.reduce((a, r) => a + (r.lastAtsScore || 0), 0) / scored.length)
      : null;
    return {
      total: resumes.length,
      avgCompletion,
      avgAts,
    };
  }, [resumes]);

  const filteredResumes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return resumes.filter((r) => {
      const matchesTemplate = templateFilter === 'all' || r.style.templateId === templateFilter;
      const matchesSearch =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.personalInfo.fullName.toLowerCase().includes(q) ||
        r.targetRole.toLowerCase().includes(q);
      return matchesTemplate && matchesSearch;
    });
  }, [resumes, search, templateFilter]);

  const handleDownload = (resume: ResumeData) => {
    try {
      exportResumeToPdf(resume);
      onNotify('success', 'PDF downloaded', `"${resume.title}" exported as A4 PDF.`);
    } catch {
      onNotify('error', 'Export failed', 'Unable to generate PDF for this resume.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header Intro */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {mode === 'dashboard' ? 'Resume Dashboard' : 'My Resumes'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {mode === 'dashboard'
              ? 'Track completion progress, open recent drafts, or create a new ATS-ready resume.'
              : 'Manage, duplicate, filter, and export all of your saved resumes.'}
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenTemplates}
            className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap"
          >
            Browse Templates
          </button>
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <FilePlus2 className="w-4 h-4" />
            Create New Resume
          </button>
        </div>
      </div>

      {/* KPI Strip on Dashboard */}
      {mode === 'dashboard' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Saved Resumes
            </div>
            <div className="mt-2 font-display text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
              {stats.total}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Stored locally in your browser
            </div>
          </div>

          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Average Completion
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                {stats.avgCompletion}%
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">across drafts</span>
            </div>
            <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all"
                style={{ width: `${stats.avgCompletion}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Avg. Estimated ATS Score
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                {stats.avgAts !== null ? `${stats.avgAts}` : '—'}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {stats.avgAts !== null ? '/ 100 estimate' : 'Run ATS Analyzer'}
              </span>
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Based on analyzed resumes
            </div>
          </div>
        </div>
      )}

      {/* Search & Template Filter Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by resume title, name, or target role..."
            className="w-full pl-9 pr-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-lg overflow-x-auto">
          <button
            type="button"
            onClick={() => setTemplateFilter('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              templateFilter === 'all'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            All ({resumes.length})
          </button>
          {TEMPLATE_METADATA.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTemplateFilter(t.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                templateFilter === t.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Resumes Grid */}
      {filteredResumes.length === 0 ? (
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 text-center">
          <FileText className="w-9 h-9 text-slate-400 mx-auto mb-3" />
          <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
            {resumes.length === 0 ? 'No resumes created yet' : 'No matching resumes found'}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
            {resumes.length === 0
              ? 'Start building your first ATS-friendly resume with live preview and Gemini AI assistance.'
              : 'Try clearing your search query or switching the template filter.'}
          </p>
          <button
            type="button"
            onClick={resumes.length === 0 ? onCreateNew : () => { setSearch(''); setTemplateFilter('all'); }}
            className="mt-5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
          >
            {resumes.length === 0 ? 'Create First Resume' : 'Reset Filters'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredResumes.map((resume) => {
            const completion = calculateCompletion(resume);
            const tplName =
              TEMPLATE_METADATA.find((t) => t.id === resume.style.templateId)?.name || 'Modern';
            const isDeleting = confirmDeleteId === resume.id;

            return (
              <div
                key={resume.id}
                className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                {/* Live Miniature Preview */}
                <button
                  type="button"
                  onClick={() => onEdit(resume.id)}
                  className="relative h-52 w-full bg-slate-100 dark:bg-slate-950 overflow-hidden border-b border-slate-200 dark:border-slate-800 text-left group"
                  aria-label={`Open ${resume.title} in editor`}
                >
                  <div
                    className="origin-top-left pointer-events-none select-none shadow-sm"
                    style={{
                      transform: 'scale(0.32)',
                      width: '794px',
                      position: 'absolute',
                      top: '12px',
                      left: '50%',
                      marginLeft: '-127px',
                    }}
                  >
                    <ResumeRenderer resume={resume} />
                  </div>
                  <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/15 transition-colors flex items-end justify-end p-3">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900 text-white text-xs font-medium">
                      Open Editor
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>

                {/* Card Details */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="font-display font-bold text-base text-slate-900 dark:text-white truncate">
                      {resume.title || 'Untitled Resume'}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span>{tplName}</span>
                      <span aria-hidden="true">·</span>
                      <span>Updated {formatRelativeDate(resume.updatedAt)}</span>
                      {typeof resume.lastAtsScore === 'number' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums font-medium text-slate-700 dark:text-slate-300">
                            ATS {resume.lastAtsScore}/100
                          </span>
                        </>
                      )}
                    </div>

                    {/* Completion Indicator */}
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-slate-600 dark:text-slate-400">Completion</span>
                        <span className="font-mono-tabular font-semibold text-slate-800 dark:text-slate-200">
                          {completion.percentage}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${completion.percentage}%`,
                            backgroundColor: completion.percentage >= 80 ? '#16A34A' : '#2563EB',
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  {isDeleting ? (
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                      <span className="text-rose-600 dark:text-rose-400 font-medium">
                        Delete permanently?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            onDelete(resume.id);
                          }}
                          className="px-2.5 py-1.5 rounded-md bg-rose-600 hover:bg-rose-700 text-white font-medium"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(resume.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-500 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onAnalyzeAts(resume.id)}
                          title="Run ATS Analysis"
                          aria-label="Run ATS Analysis"
                          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Target className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownload(resume)}
                          title="Download PDF"
                          aria-label="Download PDF"
                          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicate(resume.id)}
                          title="Duplicate Resume"
                          aria-label="Duplicate Resume"
                          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(resume.id)}
                          title="Delete Resume"
                          aria-label="Delete Resume"
                          className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
