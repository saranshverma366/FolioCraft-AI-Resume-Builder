import type { ResumeData, TemplateId, FontStyleId } from '../types/resume';

export const ACCENT_COLORS = [
  { name: 'Cobalt Blue', value: '#2563EB' },
  { name: 'Indigo', value: '#4F46E5' },
  { name: 'Deep Navy', value: '#0F172A' },
  { name: 'Royal Violet', value: '#6D28D9' },
  { name: 'Emerald', value: '#059669' },
  { name: 'Slate Teal', value: '#0F766E' },
  { name: 'Burgundy', value: '#9F1239' },
];

export const TEMPLATE_METADATA: {
  id: TemplateId;
  name: string;
  category: string;
  description: string;
  bestFor: string;
}[] = [
  {
    id: 'modern',
    name: 'Modern Professional',
    category: 'Versatile',
    description: 'Clean executive header with crisp typographic hierarchy, accent rules, and balanced white space.',
    bestFor: 'Software Engineers, Product Managers, Consultants',
  },
  {
    id: 'minimalist',
    name: 'Minimalist',
    category: 'ATS-First',
    description: 'Editorial single-column typography engineered for effortless recruiter scanning and clean ATS parsing.',
    bestFor: 'All Industries, Tech Leads, Analysts',
  },
  {
    id: 'corporate',
    name: 'Corporate',
    category: 'Executive',
    description: 'Authoritative structured layout with classic section dividers, formal proportions, and refined alignment.',
    bestFor: 'Finance, Operations, Strategy, Senior Leadership',
  },
  {
    id: 'creative',
    name: 'Creative',
    category: 'Two-Column',
    description: 'Structured two-column design pairing a soft-tinted profile rail with a spacious career narrative column.',
    bestFor: 'Designers, Marketers, Frontend Developers',
  },
  {
    id: 'fresher',
    name: 'Fresher / Student',
    category: 'Early Career',
    description: 'Highlights Education, Academic Projects, Technical Skills, and Internships right at the top.',
    bestFor: 'University Students, Recent Graduates, Career Switchers',
  },
];

export const FONT_OPTIONS: { id: FontStyleId; name: string; sample: string; stack: string }[] = [
  {
    id: 'sans',
    name: 'Modern Sans',
    sample: 'Plus Jakarta & DM Sans',
    stack: '"DM Sans", "Plus Jakarta Sans", sans-serif',
  },
  {
    id: 'serif',
    name: 'Editorial Serif',
    sample: 'Lora Classic',
    stack: '"Lora", Georgia, serif',
  },
  {
    id: 'geometric',
    name: 'Geometric Clean',
    sample: 'Manrope',
    stack: '"Manrope", sans-serif',
  },
  {
    id: 'technical',
    name: 'Technical Mono Accent',
    sample: 'DM Sans + JetBrains Mono',
    stack: '"DM Sans", sans-serif',
  },
];

export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createBlankResume(
  templateId: TemplateId = 'modern',
  accentColor = '#2563EB',
  fontStyle: FontStyleId = 'sans'
): ResumeData {
  const now = new Date().toISOString();
  return {
    id: generateId(),
    title: 'Untitled Resume',
    targetRole: '',
    createdAt: now,
    updatedAt: now,
    style: {
      templateId,
      accentColor,
      fontStyle,
      spacing: 'balanced',
      fontSize: 'md',
    },
    personalInfo: {
      fullName: '',
      professionalTitle: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      github: '',
      portfolio: '',
    },
    summary: '',
    education: [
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
    workExperience: [],
    projects: [],
    skills: {
      technical: [],
      soft: [],
      programmingLanguages: [],
      tools: [],
    },
    certifications: [],
    achievements: [],
    additional: {
      internships: [],
      volunteer: [],
      languages: [],
      extracurricular: [],
    },
  };
}

export const SAMPLE_RESUMES: ResumeData[] = [
  {
    id: 'sample-fullstack-engineer',
    title: 'Senior Full-Stack Engineer (Sample)',
    targetRole: 'Senior Full-Stack Software Engineer',
    createdAt: '2026-12-01T09:00:00.000Z',
    updatedAt: '2026-12-12T14:30:00.000Z',
    lastAtsScore: 88,
    style: {
      templateId: 'modern',
      accentColor: '#2563EB',
      fontStyle: 'sans',
      spacing: 'balanced',
      fontSize: 'md',
    },
    personalInfo: {
      fullName: 'Aarav Mehta',
      professionalTitle: 'Senior Full-Stack Software Engineer',
      email: 'aarav.mehta@example.com',
      phone: '+1 (415) 555-0194',
      location: 'San Francisco, CA',
      linkedin: 'https://linkedin.com/in/aaravmehta',
      github: 'https://github.com/aaravmehta',
      portfolio: 'https://aaravmehta.dev',
    },
    summary:
      'Full-Stack Software Engineer with 5+ years of experience architecting high-throughput web applications in TypeScript, React, and Node.js. Proven track record of cutting API latency by 42%, mentoring cross-functional product teams, and delivering accessible customer-facing platforms serving 400K+ monthly active users.',
    education: [
      {
        id: 'edu-1',
        institution: 'University of Washington',
        degree: 'B.S. in Computer Science',
        branch: 'Distributed Systems & Software Engineering',
        startYear: '2016',
        graduationYear: '2020',
        score: '3.86 / 4.00 GPA',
      },
    ],
    workExperience: [
      {
        id: 'exp-1',
        company: 'Northstar Cloud Systems',
        jobTitle: 'Senior Full-Stack Engineer',
        duration: 'Mar 2023 – Present',
        responsibilities: [
          'Architected a multi-tenant React and TypeScript analytics workspace used daily by 1,200+ enterprise operations teams.',
          'Designed REST and GraphQL microservices in Node.js and PostgreSQL with Redis read-through caching and structured observability.',
          'Led code reviews, technical RFCs, and onboarding mentorship for 4 mid-level engineers across two product squads.',
        ],
        achievements: [
          'Reduced p95 dashboard query latency from 1.4s to 310ms by introducing cursor pagination and composite PostgreSQL indexes.',
          'Spearheaded automated CI/CD release pipelines with Playwright visual regression tests, cutting production hotfixes by 60%.',
        ],
      },
      {
        id: 'exp-2',
        company: 'FinBridge Labs',
        jobTitle: 'Software Engineer',
        duration: 'Jul 2020 – Feb 2023',
        responsibilities: [
          'Built customer onboarding and automated reconciliation dashboards using React, Tailwind CSS, and Express APIs.',
          'Collaborated with product designers and compliance analysts to ship WCAG AA accessible billing workflows.',
        ],
        achievements: [
          'Increased self-serve merchant activation rate by 24% after redesigning the multi-step verification flow.',
          'Eliminated $18K/year in redundant third-party API fees by consolidating webhook batching workers.',
        ],
      },
    ],
    projects: [
      {
        id: 'proj-1',
        name: 'PulseTrace — Open-Source API Latency Monitor',
        description:
          'Lightweight synthetic endpoint monitoring tool that alerts engineering teams on p99 latency regressions and SSL expirations.',
        technologies: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Docker'],
        link: 'https://github.com/aaravmehta/pulsetrace',
        keyContributions: [
          'Engineered concurrent probe scheduling workers capable of checking 2,500 endpoints per minute with minimal memory overhead.',
          'Built a live incident timeline UI with CSV export and Slack webhook notifications.',
        ],
      },
    ],
    skills: {
      technical: ['System Design', 'REST & GraphQL APIs', 'Web Accessibility (WCAG AA)', 'Microservices', 'CI/CD'],
      programmingLanguages: ['TypeScript', 'JavaScript (ES2023)', 'Python', 'SQL', 'HTML5 / CSS3'],
      tools: ['React', 'Node.js', 'Express', 'PostgreSQL', 'Redis', 'Docker', 'AWS', 'GitHub Actions'],
      soft: ['Technical Mentorship', 'Cross-Functional Collaboration', 'RFC Writing', 'Stakeholder Communication'],
    },
    certifications: [
      {
        id: 'cert-1',
        name: 'AWS Certified Solutions Architect – Associate',
        issuer: 'Amazon Web Services',
        date: 'Aug 2024',
      },
    ],
    achievements: [
      'Winner, Northstar Internal Engineering Hackathon (2024) for automated SQL slow-query diagnostics.',
      'Published technical deep-dive on React rendering performance featured in JavaScript Weekly.',
    ],
    additional: {
      internships: [],
      volunteer: [
        {
          id: 'vol-1',
          organization: 'CodePath Student Mentorship',
          role: 'Volunteer Technical Mentor',
          duration: '2022 – Present',
          description: 'Conduct mock technical interviews and resume reviews for 15+ undergraduate students each semester.',
        },
      ],
      languages: ['English (Fluent)', 'Hindi (Native)'],
      extracurricular: ['Bay Area Systems Engineering Meetup Organizer'],
    },
  },
  {
    id: 'sample-cs-fresher',
    title: 'CS Graduate / Software Intern (Sample)',
    targetRole: 'Junior Software Developer / SDE-1',
    createdAt: '2026-12-05T11:15:00.000Z',
    updatedAt: '2026-12-13T10:05:00.000Z',
    lastAtsScore: 84,
    style: {
      templateId: 'fresher',
      accentColor: '#4F46E5',
      fontStyle: 'geometric',
      spacing: 'balanced',
      fontSize: 'md',
    },
    personalInfo: {
      fullName: 'Maya Chen',
      professionalTitle: 'Computer Science Graduate · Aspiring Software Engineer',
      email: 'maya.chen@example.edu',
      phone: '+1 (617) 555-0148',
      location: 'Boston, MA',
      linkedin: 'https://linkedin.com/in/mayachen-cs',
      github: 'https://github.com/mayachen-dev',
      portfolio: 'https://mayachen.codes',
    },
    summary:
      'Computer Science B.S. graduate (3.91 GPA) with hands-on internship experience building React frontends, Python data pipelines, and cloud-hosted APIs. Seeking an entry-level Software Engineer role to contribute clean, well-tested code to user-focused products.',
    education: [
      {
        id: 'edu-f1',
        institution: 'Northeastern University',
        degree: 'B.S. in Computer Science',
        branch: 'Software Systems & Machine Learning',
        startYear: '2022',
        graduationYear: '2026',
        score: '3.91 / 4.00 CGPA (Dean’s List)',
      },
    ],
    workExperience: [],
    projects: [
      {
        id: 'proj-f1',
        name: 'CampusFlow — Course Schedule & Prerequisite Planner',
        description:
          'Interactive web planner helping university students validate prerequisite graphs and build conflict-free semester timetables.',
        technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'SQLite'],
        link: 'https://github.com/mayachen-dev/campusflow',
        keyContributions: [
          'Implemented a directed acyclic graph (DAG) prerequisite validator supporting 450+ catalog courses.',
          'Adopted by 320+ peers during fall registration, reducing schedule planning time from hours to minutes.',
        ],
      },
      {
        id: 'proj-f2',
        name: 'EcoRoute — Transit Carbon Footprint Comparator',
        description:
          'Full-stack commute analysis web app comparing travel duration and estimated CO2 output across public transit, cycling, and driving.',
        technologies: ['Python', 'FastAPI', 'React', 'PostgreSQL'],
        link: 'https://github.com/mayachen-dev/ecoroute',
        keyContributions: [
          'Built RESTful FastAPI endpoints with caching for transit timetables and emission factor datasets.',
          'Created responsive comparison charts and unit test coverage exceeding 85%.',
        ],
      },
    ],
    skills: {
      technical: ['Data Structures & Algorithms', 'Object-Oriented Design', 'REST APIs', 'Relational Databases', 'Unit Testing'],
      programmingLanguages: ['TypeScript', 'JavaScript', 'Python', 'Java', 'SQL'],
      tools: ['React', 'Next.js', 'Node.js', 'Git', 'Docker', 'PostgreSQL', 'Figma'],
      soft: ['Problem Solving', 'Team Collaboration', 'Agile Workflows', 'Clear Documentation'],
    },
    certifications: [
      {
        id: 'cert-f1',
        name: 'Google Cloud Digital Leader',
        issuer: 'Google Cloud',
        date: 'May 2025',
      },
    ],
    achievements: [
      '1st Place Best Student Tool, Boston University Hackathon (2025) out of 75 teams.',
      'Undergraduate Teaching Assistant for CS 3500 (Object-Oriented Design) across 3 semesters.',
    ],
    additional: {
      internships: [
        {
          id: 'int-1',
          organization: 'ClearPath Health Tech',
          role: 'Software Engineering Intern',
          duration: 'May 2025 – Aug 2025',
          highlights:
            'Developed reusable React form components and automated Jest test suites for the patient intake portal, improving form completion speed by 18%.',
        },
      ],
      volunteer: [
        {
          id: 'vol-f1',
          organization: 'Girls Who Code Boston Chapter',
          role: 'Workshop Facilitator',
          duration: '2024 – 2026',
          description: 'Led bi-weekly introductory Python and web development labs for 25 high school students.',
        },
      ],
      languages: ['English (Native)', 'Mandarin (Conversational)'],
      extracurricular: ['Vice President, Northeastern ACM Student Chapter', 'Intramural Badminton Captain'],
    },
  },
];

export interface CompletionReport {
  percentage: number;
  completedCount: number;
  totalCount: number;
  missingItems: string[];
}

export function calculateCompletion(resume: ResumeData): CompletionReport {
  const checks: { label: string; done: boolean }[] = [
    { label: 'Full name & title', done: Boolean(resume.personalInfo.fullName.trim() && resume.personalInfo.professionalTitle.trim()) },
    { label: 'Contact email & phone', done: Boolean(resume.personalInfo.email.trim() && resume.personalInfo.phone.trim()) },
    { label: 'Professional summary', done: resume.summary.trim().length >= 30 },
    {
      label: 'Education entry',
      done: resume.education.some((e) => e.institution.trim() && e.degree.trim()),
    },
    {
      label: 'Experience or internship',
      done:
        resume.workExperience.some((w) => w.company.trim() && w.jobTitle.trim()) ||
        resume.additional.internships.some((i) => i.organization.trim() && i.role.trim()),
    },
    {
      label: 'Projects showcase',
      done: resume.projects.some((p) => p.name.trim() && p.description.trim()),
    },
    {
      label: 'Skills listed (4+)',
      done:
        resume.skills.technical.length +
          resume.skills.programmingLanguages.length +
          resume.skills.tools.length +
          resume.skills.soft.length >=
        4,
    },
    {
      label: 'Certifications or achievements',
      done: resume.certifications.length > 0 || resume.achievements.length > 0,
    },
  ];

  const completedCount = checks.filter((c) => c.done).length;
  const totalCount = checks.length;
  const percentage = Math.round((completedCount / totalCount) * 100);
  const missingItems = checks.filter((c) => !c.done).map((c) => c.label);

  return { percentage, completedCount, totalCount, missingItems };
}
