import React, { useRef } from 'react';
import { Download, Upload, RotateCcw, Sun, Moon, Check } from 'lucide-react';
import type { AppSettings, FontStyleId, ResumeData, TemplateId } from '../../types/resume';
import { ACCENT_COLORS, FONT_OPTIONS, TEMPLATE_METADATA } from '../../data/sampleResumes';

interface SettingsPageProps {
  settings: AppSettings;
  resumes: ResumeData[];
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onImportResumes: (imported: ResumeData[]) => void;
  onRestoreSamples: () => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, message?: string) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  resumes,
  onUpdateSettings,
  onImportResumes,
  onRestoreSamples,
  onNotify,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(resumes, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `foliocraft-resumes-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('success', 'Backup exported', `Saved ${resumes.length} resume(s) as JSON.`);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) {
          throw new Error('Backup file must contain an array of resumes.');
        }
        const valid = parsed.filter(
          (item): item is ResumeData =>
            typeof item === 'object' &&
            item !== null &&
            typeof item.id === 'string' &&
            typeof item.personalInfo === 'object'
        );
        if (valid.length === 0) {
          throw new Error('No valid resume entries were found in the file.');
        }
        onImportResumes(valid);
        onNotify('success', 'Backup imported', `Imported ${valid.length} resume(s).`);
      } catch (err) {
        onNotify(
          'error',
          'Import failed',
          err instanceof Error ? err.message : 'Invalid JSON backup file.'
        );
      } finally {
        if (fileRef.current) fileRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Settings
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Configure workspace appearance, default resume styling, and local data backups.
        </p>
      </div>

      {/* Appearance */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div>
          <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
            Appearance
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Choose between Light and Dark mode for the workspace interface. Exported resumes always
            render on crisp white A4 paper.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 max-w-md">
          <button
            type="button"
            onClick={() => onUpdateSettings({ theme: 'light' })}
            className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-colors ${
              settings.theme === 'light'
                ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
            }`}
          >
            <Sun className="w-4 h-4 text-amber-500" />
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">Light Mode</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Clean white & light gray</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onUpdateSettings({ theme: 'dark' })}
            className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-colors ${
              settings.theme === 'dark'
                ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
            }`}
          >
            <Moon className="w-4 h-4 text-blue-500" />
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">Dark Mode</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Low-glare deep slate</div>
            </div>
          </button>
        </div>
      </section>

      {/* Default Resume Preferences */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div>
          <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
            Default Resume Preferences
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Applied automatically whenever you click “Create New Resume”.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Default Template
            </label>
            <select
              value={settings.defaultTemplate}
              onChange={(e) => onUpdateSettings({ defaultTemplate: e.target.value as TemplateId })}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              {TEMPLATE_METADATA.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Default Font Style
            </label>
            <select
              value={settings.defaultFontStyle}
              onChange={(e) => onUpdateSettings({ defaultFontStyle: e.target.value as FontStyleId })}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Default Accent Color
          </label>
          <div className="flex flex-wrap gap-2">
            {ACCENT_COLORS.map((c) => {
              const active = settings.defaultAccentColor === c.value;
              return (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => onUpdateSettings({ defaultAccentColor: c.value })}
                  title={c.name}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center border-2 ${
                    active ? 'border-slate-900 dark:border-white' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c.value }}
                >
                  {active && <Check className="w-4 h-4 text-white" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <div className="text-sm font-medium text-slate-900 dark:text-white">
                Auto-save edits locally
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Persist changes automatically to browser storage as you edit.
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.autoSave}
              onChange={(e) => onUpdateSettings({ autoSave: e.target.checked })}
              className="w-4 h-4 accent-blue-600 rounded"
            />
          </label>

          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <div className="text-sm font-medium text-slate-900 dark:text-white">
                Show A4 page-break guide line
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Display a subtle dashed marker in the live preview showing where Page 2 begins.
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.showPageBreakGuide}
              onChange={(e) => onUpdateSettings({ showPageBreakGuide: e.target.checked })}
              className="w-4 h-4 accent-blue-600 rounded"
            />
          </label>
        </div>
      </section>

      {/* Local Data & Backup */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div>
          <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
            Data & Local Backup
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Your resumes are saved locally in this browser. Export a JSON backup anytime to move
            resumes across devices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 dark:bg-blue-600 hover:opacity-90 text-white text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" />
            Export Resumes JSON
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold"
          >
            <Upload className="w-3.5 h-3.5" />
            Import Backup JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={onRestoreSamples}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Add Sample Resumes
          </button>
        </div>
      </section>
    </div>
  );
};
