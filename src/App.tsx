import { useCallback, useEffect, useState } from 'react';
import type {
  AppPage,
  AppSettings,
  FontStyleId,
  ResumeData,
  TemplateId,
  ToastItem,
} from './types/resume';
import {
  SAMPLE_RESUMES,
  createBlankResume,
  generateId,
} from './data/sampleResumes';
import {
  loadResumes,
  loadSettings,
  saveResumes,
  saveSettings,
} from './utils/storage';
import { SidebarShell } from './components/layout/SidebarShell';
import { ToastStack } from './components/layout/ToastStack';
import { LandingPage } from './components/pages/LandingPage';
import { DashboardPage } from './components/pages/DashboardPage';
import { ResumeEditorPage } from './components/pages/ResumeEditorPage';
import { TemplatesPage } from './components/pages/TemplatesPage';
import { AtsAnalyzerPage } from './components/pages/AtsAnalyzerPage';
import { SettingsPage } from './components/pages/SettingsPage';
import { HelpPage } from './components/pages/HelpPage';

export default function App() {
  const [page, setPage] = useState<AppPage>('landing');
  const [resumes, setResumes] = useState<ResumeData[]>(() => loadResumes());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [activeResumeId, setActiveResumeId] = useState<string | null>(
    () => loadResumes()[0]?.id || null
  );
  const [atsTargetId, setAtsTargetId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Apply light / dark mode cleanly on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveSettings(settings);
  }, [settings]);

  // Auto-save resumes when enabled
  useEffect(() => {
    if (settings.autoSave) {
      saveResumes(resumes);
    }
  }, [resumes, settings.autoSave]);

  const notify = useCallback(
    (type: 'success' | 'error' | 'info', title: string, message?: string) => {
      const id = generateId();
      setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const handleCreateNew = useCallback(
    (
      templateId?: TemplateId,
      accentColor?: string,
      fontStyle?: FontStyleId
    ) => {
      const fresh = createBlankResume(
        templateId || settings.defaultTemplate,
        accentColor || settings.defaultAccentColor,
        fontStyle || settings.defaultFontStyle
      );
      fresh.title = `New Resume ${resumes.length + 1}`;
      setResumes((prev) => [fresh, ...prev]);
      setActiveResumeId(fresh.id);
      setPage('editor');
      notify('success', 'New resume created', 'Start filling in your details on the left.');
    },
    [resumes.length, settings, notify]
  );

  const handleEdit = useCallback((id: string) => {
    setActiveResumeId(id);
    setPage('editor');
  }, []);

  const handleDuplicate = useCallback(
    (id: string) => {
      const target = resumes.find((r) => r.id === id);
      if (!target) return;
      const now = new Date().toISOString();
      const copy: ResumeData = {
        ...JSON.parse(JSON.stringify(target)),
        id: generateId(),
        title: `${target.title} (Copy)`,
        createdAt: now,
        updatedAt: now,
      };
      setResumes((prev) => [copy, ...prev]);
      notify('success', 'Resume duplicated', `Created "${copy.title}".`);
    },
    [resumes, notify]
  );

  const handleDelete = useCallback(
    (id: string) => {
      const target = resumes.find((r) => r.id === id);
      setResumes((prev) => {
        const next = prev.filter((r) => r.id !== id);
        if (activeResumeId === id) {
          setActiveResumeId(next[0]?.id || null);
        }
        return next;
      });
      notify('info', 'Resume deleted', target ? `Removed "${target.title}".` : undefined);
    },
    [resumes, activeResumeId, notify]
  );

  const handleUpdateActiveResume = useCallback(
    (updater: (prev: ResumeData) => ResumeData) => {
      setResumes((prev) =>
        prev.map((r) => {
          if (r.id !== activeResumeId) return r;
          const updated = updater(r);
          return { ...updated, updatedAt: new Date().toISOString() };
        })
      );
    },
    [activeResumeId]
  );

  const handleManualSave = useCallback(() => {
    saveResumes(resumes);
    notify('success', 'Resume saved', 'All changes have been saved locally.');
  }, [resumes, notify]);

  const handleApplyTemplateToActive = useCallback(
    (templateId: TemplateId, accentColor: string, fontStyle: FontStyleId) => {
      if (!activeResumeId) {
        handleCreateNew(templateId, accentColor, fontStyle);
        return;
      }
      setResumes((prev) =>
        prev.map((r) =>
          r.id === activeResumeId
            ? {
                ...r,
                updatedAt: new Date().toISOString(),
                style: { ...r.style, templateId, accentColor, fontStyle },
              }
            : r
        )
      );
      setPage('editor');
      notify('success', 'Template applied', 'Updated active resume design.');
    },
    [activeResumeId, handleCreateNew, notify]
  );

  const handleAnalyzeAts = useCallback((id: string) => {
    setAtsTargetId(id);
    setPage('ats-analyzer');
  }, []);

  const handleAtsScoreUpdated = useCallback((resumeId: string, score: number) => {
    setResumes((prev) =>
      prev.map((r) => (r.id === resumeId ? { ...r, lastAtsScore: score } : r))
    );
  }, []);

  const handleImportResumes = useCallback((imported: ResumeData[]) => {
    setResumes((prev) => {
      const existingIds = new Set(prev.map((r) => r.id));
      const merged = [
        ...imported.map((item) =>
          existingIds.has(item.id) ? { ...item, id: generateId() } : item
        ),
        ...prev,
      ];
      saveResumes(merged);
      return merged;
    });
  }, []);

  const handleRestoreSamples = useCallback(() => {
    setResumes((prev) => {
      const additions = SAMPLE_RESUMES.map((s) => ({
        ...JSON.parse(JSON.stringify(s)),
        id: generateId(),
        updatedAt: new Date().toISOString(),
      }));
      const next = [...additions, ...prev];
      saveResumes(next);
      return next;
    });
    notify('success', 'Sample resumes added', 'Added Senior Engineer and CS Graduate samples.');
  }, [notify]);

  const handleNavigate = useCallback(
    (nextPage: AppPage) => {
      if (nextPage === 'editor' && !activeResumeId) {
        if (resumes.length > 0) {
          setActiveResumeId(resumes[0].id);
        } else {
          handleCreateNew();
          return;
        }
      }
      setPage(nextPage);
    },
    [activeResumeId, resumes, handleCreateNew]
  );

  const activeResume =
    resumes.find((r) => r.id === activeResumeId) || resumes[0] || null;

  const pageTitleMap: Record<AppPage, string> = {
    landing: 'Home',
    dashboard: 'Dashboard',
    editor: activeResume ? activeResume.title || 'Resume Editor' : 'Create Resume',
    'my-resumes': 'My Resumes',
    templates: 'Resume Templates',
    'ats-analyzer': 'ATS Analyzer',
    settings: 'Settings',
    help: 'Help & Support',
  };

  if (page === 'landing') {
    return (
      <>
        <LandingPage
          onNavigate={handleNavigate}
          onStartWithTemplate={(tplId) => handleCreateNew(tplId)}
          theme={settings.theme}
          onToggleTheme={toggleTheme}
        />
        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <>
      <SidebarShell
        currentPage={page}
        onNavigate={handleNavigate}
        onCreateNew={() => handleCreateNew()}
        theme={settings.theme}
        onToggleTheme={toggleTheme}
        pageTitle={pageTitleMap[page]}
      >
        {(page === 'dashboard' || page === 'my-resumes') && (
          <DashboardPage
            mode={page}
            resumes={resumes}
            onCreateNew={() => handleCreateNew()}
            onEdit={handleEdit}
            onDuplicate={handleDuplicate}
            onDelete={handleDelete}
            onAnalyzeAts={handleAnalyzeAts}
            onOpenTemplates={() => setPage('templates')}
            onNotify={notify}
          />
        )}

        {page === 'editor' && activeResume && (
          <ResumeEditorPage
            resume={activeResume}
            showPageBreakGuide={settings.showPageBreakGuide}
            onUpdateResume={handleUpdateActiveResume}
            onManualSave={handleManualSave}
            onNotify={notify}
          />
        )}

        {page === 'templates' && (
          <TemplatesPage
            resumes={resumes}
            activeResumeId={activeResume?.id || null}
            onApplyToActive={handleApplyTemplateToActive}
            onCreateWithTemplate={handleCreateNew}
          />
        )}

        {page === 'ats-analyzer' && (
          <AtsAnalyzerPage
            resumes={resumes}
            initialResumeId={atsTargetId || activeResume?.id || null}
            onScoreUpdated={handleAtsScoreUpdated}
            onEditResume={handleEdit}
            onNotify={notify}
          />
        )}

        {page === 'settings' && (
          <SettingsPage
            settings={settings}
            resumes={resumes}
            onUpdateSettings={(partial) => setSettings((prev) => ({ ...prev, ...partial }))}
            onImportResumes={handleImportResumes}
            onRestoreSamples={handleRestoreSamples}
            onNotify={notify}
          />
        )}

        {page === 'help' && <HelpPage onNavigate={handleNavigate} />}
      </SidebarShell>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
