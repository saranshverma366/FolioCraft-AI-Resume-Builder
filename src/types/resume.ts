export type TemplateId = 'modern' | 'minimalist' | 'corporate' | 'creative' | 'fresher';
export type FontStyleId = 'sans' | 'serif' | 'geometric' | 'technical';
export type SpacingDensity = 'compact' | 'balanced' | 'spacious';
export type FontScale = 'sm' | 'md' | 'lg';

export type AppPage =
  | 'landing'
  | 'dashboard'
  | 'editor'
  | 'my-resumes'
  | 'templates'
  | 'ats-analyzer'
  | 'settings'
  | 'help';

export interface PersonalInfo {
  fullName: string;
  professionalTitle: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  portfolio: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  branch: string;
  startYear: string;
  graduationYear: string;
  score: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  jobTitle: string;
  duration: string;
  responsibilities: string[];
  achievements: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  link: string;
  keyContributions: string[];
}

export interface SkillsData {
  technical: string[];
  soft: string[];
  programmingLanguages: string[];
  tools: string[];
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
}

export interface InternshipItem {
  id: string;
  organization: string;
  role: string;
  duration: string;
  highlights: string;
}

export interface VolunteerItem {
  id: string;
  organization: string;
  role: string;
  duration: string;
  description: string;
}

export interface AdditionalSections {
  internships: InternshipItem[];
  volunteer: VolunteerItem[];
  languages: string[];
  extracurricular: string[];
}

export interface ResumeStyleConfig {
  templateId: TemplateId;
  accentColor: string;
  fontStyle: FontStyleId;
  spacing: SpacingDensity;
  fontSize: FontScale;
}

export interface ResumeData {
  id: string;
  title: string;
  targetRole: string;
  updatedAt: string;
  createdAt: string;
  style: ResumeStyleConfig;
  personalInfo: PersonalInfo;
  summary: string;
  education: EducationItem[];
  workExperience: ExperienceItem[];
  projects: ProjectItem[];
  skills: SkillsData;
  certifications: CertificationItem[];
  achievements: string[];
  additional: AdditionalSections;
  lastAtsScore?: number;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  defaultTemplate: TemplateId;
  defaultAccentColor: string;
  defaultFontStyle: FontStyleId;
  autoSave: boolean;
  showPageBreakGuide: boolean;
}

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}

// Gemini AI Response Types
export interface AiSummaryResponse {
  options: { label: string; summary: string }[];
  verificationNotes: string[];
}

export interface AiBulletEnhanceResponse {
  enhancedResponsibilities: string[];
  enhancedAchievements: string[];
  verificationNotes: string[];
}

export interface AiSkillsSuggestResponse {
  technical: string[];
  programmingLanguages: string[];
  tools: string[];
  soft: string[];
  rationale: string;
  verificationReminder: string;
}

export interface AiProjectEnhanceResponse {
  description: string;
  keyContributions: string[];
  verificationNotes: string[];
}

export interface AiFullPolishResponse {
  summary: string;
  workExperience: {
    id: string;
    responsibilities: string[];
    achievements: string[];
  }[];
  projects: {
    id: string;
    description: string;
    keyContributions: string[];
  }[];
  changesSummary: string[];
  verificationNotes: string[];
}

export interface AtsAnalysisResult {
  overallScore: number;
  categoryScores: {
    keywordRelevance: number;
    sectionCompleteness: number;
    readabilityFormatting: number;
    impactActionVerbs: number;
  };
  matchedKeywords: string[];
  missingSkills: string[];
  sectionChecks: {
    section: string;
    status: 'strong' | 'needs_work' | 'missing' | string;
    note: string;
  }[];
  weakActionVerbs: {
    original: string;
    suggested: string;
    context: string;
  }[];
  readabilityNotes: string[];
  recommendations: {
    priority: 'high' | 'medium' | 'low' | string;
    title: string;
    detail: string;
  }[];
  disclaimer: string;
}

export interface JobMatchResult {
  matchPercentage: number;
  tailoredSummary: string;
  tailoredExperienceUpdates: {
    id: string;
    company: string;
    responsibilities: string[];
    achievements: string[];
  }[];
  alignedStrengths: string[];
  genuineGaps: string[];
  keywordSuggestionsToVerify: string[];
}

export interface GrammarCheckResult {
  overallAssessment: string;
  issues: {
    section: string;
    original: string;
    corrected: string;
    reason: string;
  }[];
}

export interface ResumeReviewResult {
  executiveVerdict: string;
  strengths: string[];
  missingSections: string[];
  weakDescriptions: {
    section: string;
    excerpt: string;
    suggestion: string;
  }[];
  irrelevantOrRedundant: string[];
  formattingAndStructure: string[];
}
