import type { AppSettings, ResumeData } from '../types/resume';
import { SAMPLE_RESUMES } from '../data/sampleResumes';

const RESUMES_KEY = 'foliocraft_resumes_v1';
const SETTINGS_KEY = 'foliocraft_settings_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  defaultTemplate: 'modern',
  defaultAccentColor: '#2563EB',
  defaultFontStyle: 'sans',
  autoSave: true,
  showPageBreakGuide: true,
};

export function loadResumes(): ResumeData[] {
  try {
    const raw = localStorage.getItem(RESUMES_KEY);
    if (!raw) {
      localStorage.setItem(RESUMES_KEY, JSON.stringify(SAMPLE_RESUMES));
      return SAMPLE_RESUMES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as ResumeData[];
    }
    return SAMPLE_RESUMES;
  } catch {
    return SAMPLE_RESUMES;
  }
}

export function saveResumes(resumes: ResumeData[]): void {
  try {
    localStorage.setItem(RESUMES_KEY, JSON.stringify(resumes));
  } catch {
    // Ignore storage quota errors safely
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<AppSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors safely
  }
}

/**
 * Validates URLs to prevent javascript: or data: URI injection in resume links.
 */
export function sanitizeHref(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^(mailto:)/i.test(trimmed)) return trimmed;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function displayUrl(raw: string): string {
  return raw
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/$/, '');
}

export function formatRelativeDate(iso: string): string {
  try {
    const date = new Date(iso);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return 'Recently';
  }
}
