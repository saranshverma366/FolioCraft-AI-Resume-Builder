import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const MODEL = 'gemini-4-hydrogen';

const TRUTHFULNESS_DIRECTIVE = `STRICT TRUTHFULNESS & ANTI-HALLUCINATION RULES:
1. NEVER invent, fabricate, or assume degrees, schools, GPAs, companies, job titles, employment dates, certifications, awards, achievements, projects, or skills that are not present in the user's provided information.
2. Only improve wording, grammar, clarity, impact, and organization using the facts the user explicitly supplied.
3. If an achievement would benefit from a metric that the user did not supply, do NOT invent a number—insert a clearly labeled placeholder like "[Verify: add % or count]" and list it in verification notes.
4. Any suggested skills or additions that are not already in the user's resume MUST be explicitly flagged as suggestions requiring user verification before inclusion.
5. Keep language natural, direct, ATS-friendly, and free of inflated corporate buzzwords.`;

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'Gemini API key is not configured. Please check the Settings > Secrets panel.'
    ) as Error & { status?: number };
    err.status = 503;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        msg.includes('503') ||
        msg.includes('500') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('overloaded');
      if (!isTransient || attempt === maxRetries) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 600 * Math.pow(2, attempt)));
    }
  }
  throw lastErr;
}

function parseJsonSafe<T>(raw: string | undefined, fallbackMsg: string): T {
  const text = (raw ?? '').trim();
  if (!text) {
    throw new Error(fallbackMsg);
  }
  try {
    return JSON.parse(text) as T;
  } catch {
    const cleaned = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    return JSON.parse(cleaned) as T;
  }
}

export async function generateProfessionalSummary(payload: {
  resume: Record<string, unknown>;
  targetRole?: string;
  tone?: string;
}) {
  const ai = getClient();
  const prompt = `Create 3 tailored professional summary options based strictly on this user's resume data.
Target Role: ${payload.targetRole || 'Not specified (infer only from provided title/background)'}
Preferred Tone: ${payload.tone || 'Clear, professional, achievement-focused'}

User Resume Data:
${JSON.stringify(payload.resume)}

Each summary should be 2–4 crisp sentences (45–75 words), ATS-friendly, written in implied first-person (no "I" or "my"), and strictly grounded in the provided experience, skills, projects, and education.`;

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        systemInstruction: TRUTHFULNESS_DIRECTIVE,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            options: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING, description: 'Short style name like Concise, Impact-Focused, or Role-Targeted' },
                  summary: { type: Type.STRING, description: 'The professional summary text' },
                },
                required: ['label', 'summary'],
              },
            },
            verificationNotes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Any assumptions or areas the user should verify',
            },
          },
          required: ['options', 'verificationNotes'],
        },
      },
    });
    return parseJsonSafe(response.text, 'Failed to generate summary options.');
  });
}

export async function enhanceBulletPoints(payload: {
  role?: string;
  company?: string;
  responsibilities: string;
  achievements?: string;
  targetRole?: string;
}) {
  const ai = getClient();
  const prompt = `Rewrite and strengthen the following work experience notes into crisp, ATS-friendly, achievement-oriented bullet points.
Job Title: ${payload.role || 'Unspecified'}
Company: ${payload.company || 'Unspecified'}
Target Role (optional): ${payload.targetRole || 'Same field'}
Original Responsibilities:
${payload.responsibilities}
Original Achievements:
${payload.achievements || 'None provided'}

Return 3 to 5 strong bullet points starting with vivid past-tense (or present-tense if current role) action verbs. Do NOT invent metrics, percentages, revenue numbers, or team sizes that were not provided.`;

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        systemInstruction: TRUTHFULNESS_DIRECTIVE,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            enhancedResponsibilities: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            enhancedAchievements: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            verificationNotes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['enhancedResponsibilities', 'enhancedAchievements', 'verificationNotes'],
        },
      },
    });
    return parseJsonSafe(response.text, 'Failed to enhance bullet points.');
  });
}

export async function suggestSkills(payload: {
  targetRole: string;
  currentSkills: Record<string, string[]>;
  resumeSummary?: string;
  experienceText?: string;
}) {
  const ai = getClient();
  const prompt = `Suggest relevant skills for the target role "${payload.targetRole}".
Current skills already listed by user: ${JSON.stringify(payload.currentSkills)}
User background snippet: ${payload.resumeSummary || ''} ${payload.experienceText || ''}

Exclude skills the user already listed. Categorize suggestions cleanly into technical, programmingLanguages, tools, and soft. Every suggested skill MUST be treated as a recommendation for the user to verify they actually possess before adding.`;

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        systemInstruction: TRUTHFULNESS_DIRECTIVE,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            technical: { type: Type.ARRAY, items: { type: Type.STRING } },
            programmingLanguages: { type: Type.ARRAY, items: { type: Type.STRING } },
            tools: { type: Type.ARRAY, items: { type: Type.STRING } },
            soft: { type: Type.ARRAY, items: { type: Type.STRING } },
            rationale: { type: Type.STRING },
            verificationReminder: { type: Type.STRING },
          },
          required: [
            'technical',
            'programmingLanguages',
            'tools',
            'soft',
            'rationale',
            'verificationReminder',
          ],
        },
      },
    });
    return parseJsonSafe(response.text, 'Failed to suggest skills.');
  });
}

export async function enhanceProjectDescription(payload: {
  name: string;
  description: string;
  technologies: string;
  contributions?: string;
}) {
  const ai = getClient();
  const prompt = `Transform these basic project details into a sharp, professional resume project entry without fabricating features, users, or metrics.
Project Name: ${payload.name}
Raw Description: ${payload.description}
Technologies Used: ${payload.technologies}
Key Contributions: ${payload.contributions || 'None provided'}

Return a polished 1–2 sentence overview description and 2–3 strong contribution bullets strictly grounded in the provided facts.`;

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        systemInstruction: TRUTHFULNESS_DIRECTIVE,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: { type: Type.STRING },
            keyContributions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            verificationNotes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['description', 'keyContributions', 'verificationNotes'],
        },
      },
    });
    return parseJsonSafe(response.text, 'Failed to enhance project description.');
  });
}

export async function generateFullResumePolish(payload: {
  resume: Record<string, unknown>;
  targetRole?: string;
  jobDescription?: string;
}) {
  const ai = getClient();
  const prompt = `Perform a complete, truthful AI polish and reorganization of the user's resume data for their target role.
Target Role: ${payload.targetRole || 'Based on existing title'}
Optional Job Description Context: ${payload.jobDescription || 'None provided'}

Current Resume JSON:
${JSON.stringify(payload.resume)}

Improve:
1. Professional summary (crisp, impactful, grounded in user's facts).
2. Each work experience item's responsibilities & achievements (preserve exact id, company, title, duration — ONLY improve wording of responsibilities and achievements).
3. Each project item's description & keyContributions (preserve exact id, name, technologies, link — ONLY improve wording).
4. Provide a concise list of changes made and any verificationNotes where the user should fill in real metrics or verify details.
NEVER add fake companies, degrees, certifications, projects, or skills.`;

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        systemInstruction: TRUTHFULNESS_DIRECTIVE,
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            workExperience: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  responsibilities: { type: Type.ARRAY, items: { type: Type.STRING } },
                  achievements: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['id', 'responsibilities', 'achievements'],
              },
            },
            projects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  description: { type: Type.STRING },
                  keyContributions: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['id', 'description', 'keyContributions'],
              },
            },
            changesSummary: { type: Type.ARRAY, items: { type: Type.STRING } },
            verificationNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['summary', 'workExperience', 'projects', 'changesSummary', 'verificationNotes'],
        },
      },
    });
    return parseJsonSafe(response.text, 'Failed to generate complete resume improvements.');
  });
}

export async function analyzeAtsCompatibility(payload: {
  resume: Record<string, unknown>;
  jobDescription?: string;
  targetRole?: string;
}) {
  const ai = getClient();
  const prompt = `Analyze this resume for ATS (Applicant Tracking System) compatibility and recruiter readability.
Target Role: ${payload.targetRole || 'Not specified'}
Job Description Provided: ${payload.jobDescription ? payload.jobDescription : 'None provided — evaluate general ATS readiness for the resume title/field'}

Resume Data:
${JSON.stringify(payload.resume)}

Be realistic, specific, and strictly accurate to the actual text in the resume. Score honestly from 0 to 100. Identify matched keywords actually present in the resume, missing skills/keywords from the job description (or standard expectations for the role), section completeness, weak action verbs found verbatim in the resume with stronger alternatives, readability/formatting feedback, and prioritized recommendations.`;

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        systemInstruction: TRUTHFULNESS_DIRECTIVE,
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.INTEGER, description: 'Estimated ATS compatibility score 0-100' },
            categoryScores: {
              type: Type.OBJECT,
              properties: {
                keywordRelevance: { type: Type.INTEGER },
                sectionCompleteness: { type: Type.INTEGER },
                readabilityFormatting: { type: Type.INTEGER },
                impactActionVerbs: { type: Type.INTEGER },
              },
              required: [
                'keywordRelevance',
                'sectionCompleteness',
                'readabilityFormatting',
                'impactActionVerbs',
              ],
            },
            matchedKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
            missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            sectionChecks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  section: { type: Type.STRING },
                  status: { type: Type.STRING, description: 'strong, needs_work, or missing' },
                  note: { type: Type.STRING },
                },
                required: ['section', 'status', 'note'],
              },
            },
            weakActionVerbs: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  original: { type: Type.STRING },
                  suggested: { type: Type.STRING },
                  context: { type: Type.STRING },
                },
                required: ['original', 'suggested', 'context'],
              },
            },
            readabilityNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  priority: { type: Type.STRING, description: 'high, medium, or low' },
                  title: { type: Type.STRING },
                  detail: { type: Type.STRING },
                },
                required: ['priority', 'title', 'detail'],
              },
            },
            disclaimer: { type: Type.STRING },
          },
          required: [
            'overallScore',
            'categoryScores',
            'matchedKeywords',
            'missingSkills',
            'sectionChecks',
            'weakActionVerbs',
            'readabilityNotes',
            'recommendations',
            'disclaimer',
          ],
        },
      },
    });
    return parseJsonSafe(response.text, 'Failed to analyze ATS compatibility.');
  });
}

export async function matchJobDescription(payload: {
  resume: Record<string, unknown>;
  jobDescription: string;
}) {
  const ai = getClient();
  const prompt = `Tailor this resume to better align with the pasted job description while staying 100% truthful to the candidate's real background.
Job Description:
${payload.jobDescription}

Candidate Resume:
${JSON.stringify(payload.resume)}

Provide:
1. matchPercentage (0-100 honest alignment estimate)
2. tailoredSummary (rewritten summary emphasizing relevant real experience)
3. tailoredExperienceUpdates (for existing experience items by id, reframe existing responsibilities/achievements to highlight relevant transferable skills without fabricating anything)
4. alignedStrengths (what already matches well)
5. genuineGaps (requirements from the JD not evidenced in the resume — clearly tell the user only to add them if true)
6. keywordSuggestionsToVerify (keywords from the JD the user might already know and should verify)`;

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        systemInstruction: TRUTHFULNESS_DIRECTIVE,
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matchPercentage: { type: Type.INTEGER },
            tailoredSummary: { type: Type.STRING },
            tailoredExperienceUpdates: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  company: { type: Type.STRING },
                  responsibilities: { type: Type.ARRAY, items: { type: Type.STRING } },
                  achievements: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['id', 'company', 'responsibilities', 'achievements'],
              },
            },
            alignedStrengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            genuineGaps: { type: Type.ARRAY, items: { type: Type.STRING } },
            keywordSuggestionsToVerify: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'matchPercentage',
            'tailoredSummary',
            'tailoredExperienceUpdates',
            'alignedStrengths',
            'genuineGaps',
            'keywordSuggestionsToVerify',
          ],
        },
      },
    });
    return parseJsonSafe(response.text, 'Failed to match resume against job description.');
  });
}

export async function checkGrammar(payload: { resume: Record<string, unknown> }) {
  const ai = getClient();
  const prompt = `Proofread the entire resume below for grammar, spelling, punctuation, tense consistency (past tense for completed roles, present tense for current roles), and concise phrasing.
Resume Data:
${JSON.stringify(payload.resume)}

Return every genuine issue found with the exact original text snippet, the corrected version, the section it belongs to, and a brief reason. If the resume is already grammatically clean, return an empty issues list and a short positive assessment.`;

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        systemInstruction: TRUTHFULNESS_DIRECTIVE,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallAssessment: { type: Type.STRING },
            issues: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  section: { type: Type.STRING },
                  original: { type: Type.STRING },
                  corrected: { type: Type.STRING },
                  reason: { type: Type.STRING },
                },
                required: ['section', 'original', 'corrected', 'reason'],
              },
            },
          },
          required: ['overallAssessment', 'issues'],
        },
      },
    });
    return parseJsonSafe(response.text, 'Failed to run grammar check.');
  });
}

export async function reviewResume(payload: {
  resume: Record<string, unknown>;
  targetRole?: string;
}) {
  const ai = getClient();
  const prompt = `Conduct a thorough, honest senior recruiter review of this resume.
Target Role: ${payload.targetRole || 'Inferred from resume title'}

Resume Data:
${JSON.stringify(payload.resume)}

Identify:
- strengths (what works well)
- missingSections (important sections or details that are missing or sparse)
- weakDescriptions (specific vague lines from the resume and how to strengthen them honestly)
- irrelevantOrRedundant (information that could be trimmed or tightened)
- formattingAndStructure (layout, scannability, length, and ordering advice)`;

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        systemInstruction: TRUTHFULNESS_DIRECTIVE,
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            executiveVerdict: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            missingSections: { type: Type.ARRAY, items: { type: Type.STRING } },
            weakDescriptions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  section: { type: Type.STRING },
                  excerpt: { type: Type.STRING },
                  suggestion: { type: Type.STRING },
                },
                required: ['section', 'excerpt', 'suggestion'],
              },
            },
            irrelevantOrRedundant: { type: Type.ARRAY, items: { type: Type.STRING } },
            formattingAndStructure: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'executiveVerdict',
            'strengths',
            'missingSections',
            'weakDescriptions',
            'irrelevantOrRedundant',
            'formattingAndStructure',
          ],
        },
      },
    });
    return parseJsonSafe(response.text, 'Failed to review resume.');
  });
}
