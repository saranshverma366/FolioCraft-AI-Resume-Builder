import React, { useState } from 'react';
import { Plus, Trash2, Sparkles, Loader2, Check, X } from 'lucide-react';
import type {
  AiSkillsSuggestResponse,
  AiSummaryResponse,
  ResumeData,
} from '../../types/resume';
import {
  ACCENT_COLORS,
  FONT_OPTIONS,
  TEMPLATE_METADATA,
  generateId,
} from '../../data/sampleResumes';
import { aiClient } from '../../services/aiClient';

export type EditorStepId =
  | 'personal'
  | 'summary'
  | 'education'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'certifications'
  | 'additional'
  | 'design';

interface EditorSectionsProps {
  step: EditorStepId;
  resume: ResumeData;
  onChange: (updater: (prev: ResumeData) => ResumeData) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, message?: string) => void;
}

const inputCls =
  'w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-shadow';

const labelCls = 'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5';

function validateEmail(email: string): string | null {
  if (!email.trim()) return null;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? null : 'Enter a valid email address.';
}

function validateUrl(url: string): string | null {
  if (!url.trim()) return null;
  const normalized = /^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`;
  try {
    const parsed = new URL(normalized);
    return parsed.hostname.includes('.') ? null : 'Enter a valid URL (e.g. linkedin.com/in/you).';
  } catch {
    return 'Enter a valid web address.';
  }
}

function TagInputGroup({
  label,
  placeholder,
  values,
  onAdd,
  onRemove,
}: {
  label: string;
  placeholder: string;
  values: string[];
  onAdd: (val: string) => void;
  onRemove: (idx: number) => void;
}) {
  const [draft, setDraft] = useState('');
  const handleAdd = () => {
    const parts = draft
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    for (const p of parts) {
      if (!values.some((v) => v.toLowerCase() === p.toLowerCase())) {
        onAdd(p);
      }
    }
    setDraft('');
  };

  return (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder={placeholder}
          className={inputCls}
        />
        <button
          type="button"
          onClick={handleAdd}
          className="px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
        >
          Add
        </button>
      </div>
      {values.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {values.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-medium"
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() => onRemove(idx)}
                aria-label={`Remove ${item}`}
                className="text-slate-400 hover:text-rose-600 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export const EditorSections: React.FC<EditorSectionsProps> = ({
  step,
  resume,
  onChange,
  onNotify,
}) => {
  const [aiBusyId, setAiBusyId] = useState<string | null>(null);
  const [summaryOptions, setSummaryOptions] = useState<AiSummaryResponse | null>(null);
  const [skillSuggestions, setSkillSuggestions] = useState<AiSkillsSuggestResponse | null>(null);
  const [newAchievement, setNewAchievement] = useState('');

  // Inline AI: Professional Summary
  const handleGenerateSummary = async () => {
    setAiBusyId('summary');
    try {
      const res = await aiClient.generateSummary(
        resume,
        resume.targetRole || resume.personalInfo.professionalTitle
      );
      setSummaryOptions(res);
      onNotify('success', 'Summary options ready', 'Select an option below to apply it.');
    } catch (err) {
      onNotify('error', 'AI Summary failed', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setAiBusyId(null);
    }
  };

  // Inline AI: Enhance Experience Bullets
  const handleEnhanceExperience = async (expId: string) => {
    const exp = resume.workExperience.find((e) => e.id === expId);
    if (!exp) return;
    const respText = exp.responsibilities.join('\n').trim();
    const achText = exp.achievements.join('\n').trim();
    if (!respText && !achText) {
      onNotify('info', 'Add notes first', 'Write at least one responsibility or achievement before enhancing.');
      return;
    }
    setAiBusyId(`exp-${expId}`);
    try {
      const res = await aiClient.enhanceBullets({
        role: exp.jobTitle,
        company: exp.company,
        responsibilities: respText,
        achievements: achText,
        targetRole: resume.targetRole || resume.personalInfo.professionalTitle,
      });
      onChange((prev) => ({
        ...prev,
        workExperience: prev.workExperience.map((item) =>
          item.id === expId
            ? {
                ...item,
                responsibilities: res.enhancedResponsibilities.length
                  ? res.enhancedResponsibilities
                  : item.responsibilities,
                achievements: res.enhancedAchievements.length
                  ? res.enhancedAchievements
                  : item.achievements,
              }
            : item
        ),
      }));
      onNotify(
        'success',
        'Bullet points enhanced',
        res.verificationNotes[0] || 'Review wording to confirm exact accuracy.'
      );
    } catch (err) {
      onNotify('error', 'Enhancement failed', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setAiBusyId(null);
    }
  };

  // Inline AI: Enhance Project
  const handleEnhanceProject = async (projId: string) => {
    const proj = resume.projects.find((p) => p.id === projId);
    if (!proj || !proj.name.trim()) {
      onNotify('info', 'Enter project name', 'Add a project name and brief notes before enhancing.');
      return;
    }
    setAiBusyId(`proj-${projId}`);
    try {
      const res = await aiClient.enhanceProject({
        name: proj.name,
        description: proj.description,
        technologies: proj.technologies.join(', '),
        contributions: proj.keyContributions.join('\n'),
      });
      onChange((prev) => ({
        ...prev,
        projects: prev.projects.map((item) =>
          item.id === projId
            ? {
                ...item,
                description: res.description || item.description,
                keyContributions: res.keyContributions.length
                  ? res.keyContributions
                  : item.keyContributions,
              }
            : item
        ),
      }));
      onNotify('success', 'Project entry enhanced', 'Updated description and key contributions.');
    } catch (err) {
      onNotify('error', 'Project AI failed', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setAiBusyId(null);
    }
  };

  // Inline AI: Suggest Skills
  const handleSuggestSkills = async () => {
    const role = resume.targetRole.trim() || resume.personalInfo.professionalTitle.trim();
    if (!role) {
      onNotify('info', 'Add a target role first', 'Fill in Professional Title or Target Role in Personal Info.');
      return;
    }
    setAiBusyId('skills');
    try {
      const res = await aiClient.suggestSkills({
        targetRole: role,
        currentSkills: resume.skills,
        resumeSummary: resume.summary,
        experienceText: resume.workExperience
          .map((w) => `${w.jobTitle} ${w.responsibilities.join(' ')}`)
          .join(' '),
      });
      setSkillSuggestions(res);
    } catch (err) {
      onNotify('error', 'Skill suggestion failed', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setAiBusyId(null);
    }
  };

  const addSkillToCategory = (
    category: keyof ResumeData['skills'],
    skill: string
  ) => {
    onChange((prev) => {
      if (prev.skills[category].some((s) => s.toLowerCase() === skill.toLowerCase())) {
        return prev;
      }
      return {
        ...prev,
        skills: {
          ...prev.skills,
          [category]: [...prev.skills[category], skill],
        },
      };
    });
  };

  // 1. PERSONAL INFORMATION
  if (step === 'personal') {
    const emailErr = validateEmail(resume.personalInfo.email);
    const liErr = validateUrl(resume.personalInfo.linkedin);
    const ghErr = validateUrl(resume.personalInfo.github);
    const webErr = validateUrl(resume.personalInfo.portfolio);

    return (
      <div className="space-y-5">
        <div>
          <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
            Personal Information
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Contact details and headline displayed at the top of your resume.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Resume Name (Internal)</label>
            <input
              type="text"
              value={resume.title}
              onChange={(e) => onChange((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. Software Engineer — 2026"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Target Role (Used by AI & ATS)</label>
            <input
              type="text"
              value={resume.targetRole}
              onChange={(e) => onChange((p) => ({ ...p, targetRole: e.target.value }))}
              placeholder="e.g. Full-Stack Developer"
              className={inputCls}
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Full Name *</label>
            <input
              type="text"
              value={resume.personalInfo.fullName}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  personalInfo: { ...p.personalInfo, fullName: e.target.value },
                }))
              }
              placeholder="Jane Doe"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Professional Title *</label>
            <input
              type="text"
              value={resume.personalInfo.professionalTitle}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  personalInfo: { ...p.personalInfo, professionalTitle: e.target.value },
                }))
              }
              placeholder="Software Engineer"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Email Address *</label>
            <input
              type="email"
              value={resume.personalInfo.email}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  personalInfo: { ...p.personalInfo, email: e.target.value },
                }))
              }
              placeholder="jane.doe@example.com"
              className={inputCls}
            />
            {emailErr && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{emailErr}</p>}
          </div>
          <div>
            <label className={labelCls}>Phone Number</label>
            <input
              type="tel"
              value={resume.personalInfo.phone}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  personalInfo: { ...p.personalInfo, phone: e.target.value },
                }))
              }
              placeholder="+1 (555) 123-4567"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Location</label>
            <input
              type="text"
              value={resume.personalInfo.location}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  personalInfo: { ...p.personalInfo, location: e.target.value },
                }))
              }
              placeholder="Seattle, WA"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>LinkedIn Profile</label>
            <input
              type="url"
              value={resume.personalInfo.linkedin}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  personalInfo: { ...p.personalInfo, linkedin: e.target.value },
                }))
              }
              placeholder="https://linkedin.com/in/username"
              className={inputCls}
            />
            {liErr && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{liErr}</p>}
          </div>

          <div>
            <label className={labelCls}>GitHub Profile</label>
            <input
              type="url"
              value={resume.personalInfo.github}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  personalInfo: { ...p.personalInfo, github: e.target.value },
                }))
              }
              placeholder="https://github.com/username"
              className={inputCls}
            />
            {ghErr && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{ghErr}</p>}
          </div>
          <div>
            <label className={labelCls}>Portfolio Website</label>
            <input
              type="url"
              value={resume.personalInfo.portfolio}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  personalInfo: { ...p.personalInfo, portfolio: e.target.value },
                }))
              }
              placeholder="https://yourportfolio.dev"
              className={inputCls}
            />
            {webErr && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{webErr}</p>}
          </div>
        </div>
      </div>
    );
  }

  // 2. PROFESSIONAL SUMMARY
  if (step === 'summary') {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Professional Summary
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              2–4 crisp sentences summarizing your background and strengths.
            </p>
          </div>
          <button
            type="button"
            disabled={aiBusyId === 'summary'}
            onClick={handleGenerateSummary}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            {aiBusyId === 'summary' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            {aiBusyId === 'summary' ? 'Generating...' : 'Generate with Gemini AI'}
          </button>
        </div>

        <div>
          <textarea
            rows={6}
            value={resume.summary}
            onChange={(e) => onChange((p) => ({ ...p, summary: e.target.value }))}
            placeholder="Write a concise summary of your experience, core skills, and career focus..."
            className={inputCls}
          />
          <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>Ideal length: 45–80 words</span>
            <span>{resume.summary.trim() ? resume.summary.trim().split(/\s+/).length : 0} words</span>
          </div>
        </div>

        {summaryOptions && (
          <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              AI-Generated Options (Grounded in your resume data)
            </div>
            {summaryOptions.options.map((opt, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                    {opt.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onChange((p) => ({ ...p, summary: opt.summary }));
                      onNotify('success', 'Summary updated');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900 dark:bg-blue-600 text-white text-xs font-medium hover:opacity-90"
                  >
                    <Check className="w-3 h-3" />
                    Use This
                  </button>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {opt.summary}
                </p>
              </div>
            ))}
            {summaryOptions.verificationNotes.length > 0 && (
              <p className="text-xs text-amber-700 dark:text-amber-300">
                Verify: {summaryOptions.verificationNotes.join(' ')}
              </p>
            )}
          </div>
        )}
      </div>
    );
  }

  // 3. EDUCATION
  if (step === 'education') {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Education
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              List degrees in reverse chronological order.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange((p) => ({
                ...p,
                education: [
                  ...p.education,
                  {
                    id: generateId(),
                    institution: '',
                    degree: '',
                    branch: '',
                    startYear: '',
                    graduationYear: '',
                    score: '',
                  },
                ],
              }))
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Education
          </button>
        </div>

        <div className="space-y-5">
          {resume.education.map((edu, index) => (
            <div
              key={edu.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Education #{index + 1}
                </span>
                {resume.education.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange((p) => ({
                        ...p,
                        education: p.education.filter((e) => e.id !== edu.id),
                      }))
                    }
                    className="text-xs text-slate-400 hover:text-rose-600 inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className={labelCls}>College / University</label>
                  <input
                    type="text"
                    value={edu.institution}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        education: p.education.map((item) =>
                          item.id === edu.id ? { ...item, institution: e.target.value } : item
                        ),
                      }))
                    }
                    placeholder="University of Michigan"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Degree</label>
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        education: p.education.map((item) =>
                          item.id === edu.id ? { ...item, degree: e.target.value } : item
                        ),
                      }))
                    }
                    placeholder="B.Tech / B.S. in Computer Science"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Branch / Specialization</label>
                  <input
                    type="text"
                    value={edu.branch}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        education: p.education.map((item) =>
                          item.id === edu.id ? { ...item, branch: e.target.value } : item
                        ),
                      }))
                    }
                    placeholder="Artificial Intelligence & Systems"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Start Year</label>
                  <input
                    type="text"
                    value={edu.startYear}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        education: p.education.map((item) =>
                          item.id === edu.id ? { ...item, startYear: e.target.value } : item
                        ),
                      }))
                    }
                    placeholder="2020"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Graduation Year</label>
                  <input
                    type="text"
                    value={edu.graduationYear}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        education: p.education.map((item) =>
                          item.id === edu.id ? { ...item, graduationYear: e.target.value } : item
                        ),
                      }))
                    }
                    placeholder="2024 or Expected 2027"
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>CGPA / Percentage</label>
                  <input
                    type="text"
                    value={edu.score}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        education: p.education.map((item) =>
                          item.id === edu.id ? { ...item, score: e.target.value } : item
                        ),
                      }))
                    }
                    placeholder="3.85 / 4.00 GPA or 89.4%"
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 4. WORK EXPERIENCE
  if (step === 'experience') {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Work Experience
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Enter one bullet point per line, then use Gemini AI to strengthen wording.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange((p) => ({
                ...p,
                workExperience: [
                  ...p.workExperience,
                  {
                    id: generateId(),
                    company: '',
                    jobTitle: '',
                    duration: '',
                    responsibilities: [],
                    achievements: [],
                  },
                ],
              }))
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Experience
          </button>
        </div>

        {resume.workExperience.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No work experience added yet. Students & freshers can also add internships under Additional Sections.
          </div>
        ) : (
          <div className="space-y-5">
            {resume.workExperience.map((exp, idx) => (
              <div
                key={exp.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Experience #{idx + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={aiBusyId === `exp-${exp.id}`}
                      onClick={() => handleEnhanceExperience(exp.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      {aiBusyId === `exp-${exp.id}` ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      Enhance Bullets
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChange((p) => ({
                          ...p,
                          workExperience: p.workExperience.filter((item) => item.id !== exp.id),
                        }))
                      }
                      className="p-1.5 rounded-md text-slate-400 hover:text-rose-600"
                      aria-label="Remove experience"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className={labelCls}>Company Name</label>
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) =>
                        onChange((p) => ({
                          ...p,
                          workExperience: p.workExperience.map((item) =>
                            item.id === exp.id ? { ...item, company: e.target.value } : item
                          ),
                        }))
                      }
                      placeholder="Acme Technologies"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Job Title</label>
                    <input
                      type="text"
                      value={exp.jobTitle}
                      onChange={(e) =>
                        onChange((p) => ({
                          ...p,
                          workExperience: p.workExperience.map((item) =>
                            item.id === exp.id ? { ...item, jobTitle: e.target.value } : item
                          ),
                        }))
                      }
                      placeholder="Software Engineer"
                      className={inputCls}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Employment Duration</label>
                    <input
                      type="text"
                      value={exp.duration}
                      onChange={(e) =>
                        onChange((p) => ({
                          ...p,
                          workExperience: p.workExperience.map((item) =>
                            item.id === exp.id ? { ...item, duration: e.target.value } : item
                          ),
                        }))
                      }
                      placeholder="Jun 2022 – Present"
                      className={inputCls}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Responsibilities (one bullet per line)</label>
                    <textarea
                      rows={3}
                      value={exp.responsibilities.join('\n')}
                      onChange={(e) =>
                        onChange((p) => ({
                          ...p,
                          workExperience: p.workExperience.map((item) =>
                            item.id === exp.id
                              ? { ...item, responsibilities: e.target.value.split('\n') }
                              : item
                          ),
                        }))
                      }
                      placeholder="Built REST APIs for customer onboarding&#10;Maintained React frontend components"
                      className={inputCls}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Key Achievements (one bullet per line)</label>
                    <textarea
                      rows={2}
                      value={exp.achievements.join('\n')}
                      onChange={(e) =>
                        onChange((p) => ({
                          ...p,
                          workExperience: p.workExperience.map((item) =>
                            item.id === exp.id
                              ? { ...item, achievements: e.target.value.split('\n') }
                              : item
                          ),
                        }))
                      }
                      placeholder="Improved page load performance by 35% through bundle splitting"
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 5. PROJECTS
  if (step === 'projects') {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Projects
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Showcase personal, academic, or open-source work with tech stacks and impact.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange((p) => ({
                ...p,
                projects: [
                  ...p.projects,
                  {
                    id: generateId(),
                    name: '',
                    description: '',
                    technologies: [],
                    link: '',
                    keyContributions: [],
                  },
                ],
              }))
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Project
          </button>
        </div>

        {resume.projects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No projects added yet. Click “Add Project” to highlight your technical or portfolio builds.
          </div>
        ) : (
          <div className="space-y-5">
            {resume.projects.map((proj, idx) => (
              <div
                key={proj.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Project #{idx + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={aiBusyId === `proj-${proj.id}`}
                      onClick={() => handleEnhanceProject(proj.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      {aiBusyId === `proj-${proj.id}` ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      AI Enhance Project
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChange((p) => ({
                          ...p,
                          projects: p.projects.filter((item) => item.id !== proj.id),
                        }))
                      }
                      className="p-1.5 rounded-md text-slate-400 hover:text-rose-600"
                      aria-label="Remove project"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className={labelCls}>Project Name</label>
                    <input
                      type="text"
                      value={proj.name}
                      onChange={(e) =>
                        onChange((p) => ({
                          ...p,
                          projects: p.projects.map((item) =>
                            item.id === proj.id ? { ...item, name: e.target.value } : item
                          ),
                        }))
                      }
                      placeholder="Smart Expense Tracker"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Project Link</label>
                    <input
                      type="url"
                      value={proj.link}
                      onChange={(e) =>
                        onChange((p) => ({
                          ...p,
                          projects: p.projects.map((item) =>
                            item.id === proj.id ? { ...item, link: e.target.value } : item
                          ),
                        }))
                      }
                      placeholder="https://github.com/user/project"
                      className={inputCls}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Technologies Used (comma-separated)</label>
                    <input
                      type="text"
                      value={proj.technologies.join(', ')}
                      onChange={(e) =>
                        onChange((p) => ({
                          ...p,
                          projects: p.projects.map((item) =>
                            item.id === proj.id
                              ? {
                                  ...item,
                                  technologies: e.target.value
                                    .split(',')
                                    .map((t) => t.trim())
                                    .filter(Boolean),
                                }
                              : item
                          ),
                        }))
                      }
                      placeholder="React, TypeScript, Node.js, PostgreSQL"
                      className={inputCls}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Project Description</label>
                    <textarea
                      rows={2}
                      value={proj.description}
                      onChange={(e) =>
                        onChange((p) => ({
                          ...p,
                          projects: p.projects.map((item) =>
                            item.id === proj.id ? { ...item, description: e.target.value } : item
                          ),
                        }))
                      }
                      placeholder="Briefly describe what the project solves and how it works..."
                      className={inputCls}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Key Contributions (one bullet per line)</label>
                    <textarea
                      rows={3}
                      value={proj.keyContributions.join('\n')}
                      onChange={(e) =>
                        onChange((p) => ({
                          ...p,
                          projects: p.projects.map((item) =>
                            item.id === proj.id
                              ? { ...item, keyContributions: e.target.value.split('\n') }
                              : item
                          ),
                        }))
                      }
                      placeholder="Designed database schema and indexing strategy&#10;Built responsive analytics dashboard"
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 6. SKILLS
  if (step === 'skills') {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Skills
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Type a skill or comma-separated list and press Enter.
            </p>
          </div>
          <button
            type="button"
            disabled={aiBusyId === 'skills'}
            onClick={handleSuggestSkills}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            {aiBusyId === 'skills' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            AI Suggest Skills
          </button>
        </div>

        {skillSuggestions && (
          <div className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-blue-800 dark:text-blue-300">
                  Suggested Skills for {resume.targetRole || resume.personalInfo.professionalTitle}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {skillSuggestions.verificationReminder}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSkillSuggestions(null)}
                className="text-slate-400 hover:text-slate-700"
                aria-label="Close skill suggestions"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {(
              [
                ['programmingLanguages', 'Programming Languages'],
                ['technical', 'Technical Skills'],
                ['tools', 'Tools & Technologies'],
                ['soft', 'Soft Skills'],
              ] as const
            ).map(([cat, title]) => {
              const items = skillSuggestions[cat];
              if (!items || items.length === 0) return null;
              return (
                <div key={cat}>
                  <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                    {title} — click to add if verified:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {items.map((skill) => {
                      const alreadyAdded = resume.skills[cat].some(
                        (s) => s.toLowerCase() === skill.toLowerCase()
                      );
                      return (
                        <button
                          key={skill}
                          type="button"
                          disabled={alreadyAdded}
                          onClick={() => addSkillToCategory(cat, skill)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                            alreadyAdded
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-500'
                          }`}
                        >
                          {alreadyAdded ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          {skill}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="space-y-4">
          <TagInputGroup
            label="Programming Languages"
            placeholder="e.g. TypeScript, Python, SQL"
            values={resume.skills.programmingLanguages}
            onAdd={(val) => addSkillToCategory('programmingLanguages', val)}
            onRemove={(idx) =>
              onChange((p) => ({
                ...p,
                skills: {
                  ...p.skills,
                  programmingLanguages: p.skills.programmingLanguages.filter((_, i) => i !== idx),
                },
              }))
            }
          />
          <TagInputGroup
            label="Technical Skills"
            placeholder="e.g. System Design, REST APIs, Data Modeling"
            values={resume.skills.technical}
            onAdd={(val) => addSkillToCategory('technical', val)}
            onRemove={(idx) =>
              onChange((p) => ({
                ...p,
                skills: {
                  ...p.skills,
                  technical: p.skills.technical.filter((_, i) => i !== idx),
                },
              }))
            }
          />
          <TagInputGroup
            label="Tools & Technologies"
            placeholder="e.g. React, Docker, AWS, Git, Figma"
            values={resume.skills.tools}
            onAdd={(val) => addSkillToCategory('tools', val)}
            onRemove={(idx) =>
              onChange((p) => ({
                ...p,
                skills: {
                  ...p.skills,
                  tools: p.skills.tools.filter((_, i) => i !== idx),
                },
              }))
            }
          />
          <TagInputGroup
            label="Soft Skills"
            placeholder="e.g. Mentorship, Stakeholder Communication"
            values={resume.skills.soft}
            onAdd={(val) => addSkillToCategory('soft', val)}
            onRemove={(idx) =>
              onChange((p) => ({
                ...p,
                skills: {
                  ...p.skills,
                  soft: p.skills.soft.filter((_, i) => i !== idx),
                },
              }))
            }
          />
        </div>
      </div>
    );
  }

  // 7. CERTIFICATIONS & ACHIEVEMENTS
  if (step === 'certifications') {
    return (
      <div className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                Certifications
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Relevant licenses, cloud credentials, or verified coursework.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onChange((p) => ({
                  ...p,
                  certifications: [
                    ...p.certifications,
                    { id: generateId(), name: '', issuer: '', date: '' },
                  ],
                }))
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Certification
            </button>
          </div>

          {resume.certifications.map((cert) => (
            <div
              key={cert.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 grid sm:grid-cols-3 gap-3 relative"
            >
              <div className="sm:col-span-3 flex justify-end -mb-2">
                <button
                  type="button"
                  onClick={() =>
                    onChange((p) => ({
                      ...p,
                      certifications: p.certifications.filter((c) => c.id !== cert.id),
                    }))
                  }
                  className="text-xs text-slate-400 hover:text-rose-600 inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
              <div>
                <label className={labelCls}>Certification Name</label>
                <input
                  type="text"
                  value={cert.name}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      certifications: p.certifications.map((c) =>
                        c.id === cert.id ? { ...c, name: e.target.value } : c
                      ),
                    }))
                  }
                  placeholder="AWS Solutions Architect"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Issuing Organization</label>
                <input
                  type="text"
                  value={cert.issuer}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      certifications: p.certifications.map((c) =>
                        c.id === cert.id ? { ...c, issuer: e.target.value } : c
                      ),
                    }))
                  }
                  placeholder="Amazon Web Services"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Completion Date</label>
                <input
                  type="text"
                  value={cert.date}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      certifications: p.certifications.map((c) =>
                        c.id === cert.id ? { ...c, date: e.target.value } : c
                      ),
                    }))
                  }
                  placeholder="Aug 2025"
                  className={inputCls}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div>
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Achievements & Awards
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Hackathon wins, scholarships, publications, or performance awards.
            </p>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newAchievement}
              onChange={(e) => setNewAchievement(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && newAchievement.trim()) {
                  e.preventDefault();
                  onChange((p) => ({
                    ...p,
                    achievements: [...p.achievements, newAchievement.trim()],
                  }));
                  setNewAchievement('');
                }
              }}
              placeholder="e.g. 1st Place at Regional FinTech Hackathon (2025)"
              className={inputCls}
            />
            <button
              type="button"
              onClick={() => {
                if (!newAchievement.trim()) return;
                onChange((p) => ({
                  ...p,
                  achievements: [...p.achievements, newAchievement.trim()],
                }));
                setNewAchievement('');
              }}
              className="px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Add
            </button>
          </div>

          {resume.achievements.length > 0 && (
            <ul className="space-y-2">
              {resume.achievements.map((ach, idx) => (
                <li
                  key={idx}
                  className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-sm text-slate-700 dark:text-slate-300"
                >
                  <span>{ach}</span>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((p) => ({
                        ...p,
                        achievements: p.achievements.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-slate-400 hover:text-rose-600 shrink-0 mt-0.5"
                    aria-label="Remove achievement"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }

  // 8. ADDITIONAL SECTIONS
  if (step === 'additional') {
    return (
      <div className="space-y-6">
        {/* Internships */}
        <div className="space-y-3.5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                Internships
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Dedicated section especially highlighted in the Fresher / Student template.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onChange((p) => ({
                  ...p,
                  additional: {
                    ...p.additional,
                    internships: [
                      ...p.additional.internships,
                      { id: generateId(), organization: '', role: '', duration: '', highlights: '' },
                    ],
                  },
                }))
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Internship
            </button>
          </div>

          {resume.additional.internships.map((intern) => (
            <div
              key={intern.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3"
            >
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    onChange((p) => ({
                      ...p,
                      additional: {
                        ...p.additional,
                        internships: p.additional.internships.filter((i) => i.id !== intern.id),
                      },
                    }))
                  }
                  className="text-xs text-slate-400 hover:text-rose-600 inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelCls}>Organization</label>
                  <input
                    type="text"
                    value={intern.organization}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        additional: {
                          ...p.additional,
                          internships: p.additional.internships.map((i) =>
                            i.id === intern.id ? { ...i, organization: e.target.value } : i
                          ),
                        },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Role</label>
                  <input
                    type="text"
                    value={intern.role}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        additional: {
                          ...p.additional,
                          internships: p.additional.internships.map((i) =>
                            i.id === intern.id ? { ...i, role: e.target.value } : i
                          ),
                        },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Duration</label>
                  <input
                    type="text"
                    value={intern.duration}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        additional: {
                          ...p.additional,
                          internships: p.additional.internships.map((i) =>
                            i.id === intern.id ? { ...i, duration: e.target.value } : i
                          ),
                        },
                      }))
                    }
                    placeholder="May – Aug 2025"
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Key Highlights</label>
                <textarea
                  rows={2}
                  value={intern.highlights}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      additional: {
                        ...p.additional,
                        internships: p.additional.internships.map((i) =>
                          i.id === intern.id ? { ...i, highlights: e.target.value } : i
                        ),
                      },
                    }))
                  }
                  className={inputCls}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Volunteer Experience */}
        <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3.5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Volunteer Experience
            </h3>
            <button
              type="button"
              onClick={() =>
                onChange((p) => ({
                  ...p,
                  additional: {
                    ...p.additional,
                    volunteer: [
                      ...p.additional.volunteer,
                      { id: generateId(), organization: '', role: '', duration: '', description: '' },
                    ],
                  },
                }))
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Volunteer Role
            </button>
          </div>

          {resume.additional.volunteer.map((vol) => (
            <div
              key={vol.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3"
            >
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    onChange((p) => ({
                      ...p,
                      additional: {
                        ...p.additional,
                        volunteer: p.additional.volunteer.filter((v) => v.id !== vol.id),
                      },
                    }))
                  }
                  className="text-xs text-slate-400 hover:text-rose-600 inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelCls}>Organization</label>
                  <input
                    type="text"
                    value={vol.organization}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        additional: {
                          ...p.additional,
                          volunteer: p.additional.volunteer.map((v) =>
                            v.id === vol.id ? { ...v, organization: e.target.value } : v
                          ),
                        },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Role</label>
                  <input
                    type="text"
                    value={vol.role}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        additional: {
                          ...p.additional,
                          volunteer: p.additional.volunteer.map((v) =>
                            v.id === vol.id ? { ...v, role: e.target.value } : v
                          ),
                        },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Duration</label>
                  <input
                    type="text"
                    value={vol.duration}
                    onChange={(e) =>
                      onChange((p) => ({
                        ...p,
                        additional: {
                          ...p.additional,
                          volunteer: p.additional.volunteer.map((v) =>
                            v.id === vol.id ? { ...v, duration: e.target.value } : v
                          ),
                        },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Description</label>
                <textarea
                  rows={2}
                  value={vol.description}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      additional: {
                        ...p.additional,
                        volunteer: p.additional.volunteer.map((v) =>
                          v.id === vol.id ? { ...v, description: e.target.value } : v
                        ),
                      },
                    }))
                  }
                  className={inputCls}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Languages & Extracurricular */}
        <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-4">
          <TagInputGroup
            label="Languages Spoken"
            placeholder="e.g. English (Fluent), Spanish (Intermediate)"
            values={resume.additional.languages}
            onAdd={(val) =>
              onChange((p) => ({
                ...p,
                additional: { ...p.additional, languages: [...p.additional.languages, val] },
              }))
            }
            onRemove={(idx) =>
              onChange((p) => ({
                ...p,
                additional: {
                  ...p.additional,
                  languages: p.additional.languages.filter((_, i) => i !== idx),
                },
              }))
            }
          />
          <TagInputGroup
            label="Extracurricular Activities"
            placeholder="e.g. ACM Chapter Lead, Debate Society"
            values={resume.additional.extracurricular}
            onAdd={(val) =>
              onChange((p) => ({
                ...p,
                additional: {
                  ...p.additional,
                  extracurricular: [...p.additional.extracurricular, val],
                },
              }))
            }
            onRemove={(idx) =>
              onChange((p) => ({
                ...p,
                additional: {
                  ...p.additional,
                  extracurricular: p.additional.extracurricular.filter((_, i) => i !== idx),
                },
              }))
            }
          />
        </div>
      </div>
    );
  }

  // 9. DESIGN & LAYOUT CUSTOMIZER
  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
          Template & Design Customization
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          All changes reflect immediately in the live preview and PDF export.
        </p>
      </div>

      {/* Template Picker */}
      <div>
        <label className={labelCls}>Resume Template</label>
        <div className="grid sm:grid-cols-2 gap-2.5">
          {TEMPLATE_METADATA.map((t) => {
            const active = resume.style.templateId === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    style: { ...p.style, templateId: t.id },
                  }))
                }
                className={`text-left p-3 rounded-xl border transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {t.name}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t.category}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                  {t.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Accent Color */}
      <div>
        <label className={labelCls}>Accent Color</label>
        <div className="flex flex-wrap items-center gap-2.5">
          {ACCENT_COLORS.map((color) => {
            const selected = resume.style.accentColor.toLowerCase() === color.value.toLowerCase();
            return (
              <button
                key={color.value}
                type="button"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    style: { ...p.style, accentColor: color.value },
                  }))
                }
                title={color.name}
                aria-label={`Select accent color ${color.name}`}
                className={`w-9 h-9 rounded-lg flex items-center justify-center border-2 transition-transform ${
                  selected
                    ? 'border-slate-900 dark:border-white scale-105'
                    : 'border-transparent hover:scale-105'
                }`}
                style={{ backgroundColor: color.value }}
              >
                {selected && <Check className="w-4 h-4 text-white" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Font Family */}
      <div>
        <label className={labelCls}>Typography Style</label>
        <div className="grid sm:grid-cols-2 gap-2.5">
          {FONT_OPTIONS.map((f) => {
            const active = resume.style.fontStyle === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    style: { ...p.style, fontStyle: f.id },
                  }))
                }
                className={`text-left p-3 rounded-lg border transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                }`}
              >
                <div className="text-sm font-semibold text-slate-900 dark:text-white">{f.name}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400" style={{ fontFamily: f.stack }}>
                  {f.sample}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Spacing & Font Size */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Spacing Density</label>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            {(['compact', 'balanced', 'spacious'] as const).map((density) => (
              <button
                key={density}
                type="button"
                onClick={() =>
                  onChange((p) => ({ ...p, style: { ...p.style, spacing: density } }))
                }
                className={`py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                  resume.style.spacing === density
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {density}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className={labelCls}>Text Scale</label>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            {(
              [
                ['sm', 'Compact'],
                ['md', 'Standard'],
                ['lg', 'Large'],
              ] as const
            ).map(([sz, lbl]) => (
              <button
                key={sz}
                type="button"
                onClick={() =>
                  onChange((p) => ({ ...p, style: { ...p.style, fontSize: sz } }))
                }
                className={`py-1.5 rounded-md text-xs font-medium transition-colors ${
                  resume.style.fontSize === sz
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
