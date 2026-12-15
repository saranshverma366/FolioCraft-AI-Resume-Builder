import React from 'react';
import type { ResumeData } from '../../types/resume';
import { FONT_OPTIONS } from '../../data/sampleResumes';
import { displayUrl, sanitizeHref } from '../../utils/storage';

interface ResumeRendererProps {
  resume: ResumeData;
  showPageBreakGuide?: boolean;
  className?: string;
}

const SPACING_MAP = {
  compact: {
    pagePad: 'p-7',
    sectionGap: 'space-y-3.5',
    itemGap: 'space-y-2',
    lineHeight: 'leading-snug',
  },
  balanced: {
    pagePad: 'p-9',
    sectionGap: 'space-y-5',
    itemGap: 'space-y-3',
    lineHeight: 'leading-relaxed',
  },
  spacious: {
    pagePad: 'p-11',
    sectionGap: 'space-y-6',
    itemGap: 'space-y-4',
    lineHeight: 'leading-relaxed',
  },
};

const FONT_SIZE_MAP = {
  sm: { base: 'text-[10.5px]', heading: 'text-[11px]', name: 'text-[22px]', sub: 'text-[11.5px]' },
  md: { base: 'text-[11.5px]', heading: 'text-[12px]', name: 'text-[25px]', sub: 'text-[12.5px]' },
  lg: { base: 'text-[12.5px]', heading: 'text-[13px]', name: 'text-[28px]', sub: 'text-[13.5px]' },
};

function SafeLink({ url, label, className }: { url: string; label?: string; className?: string }) {
  const safe = sanitizeHref(url);
  if (!safe) return null;
  return (
    <a
      href={safe}
      target="_blank"
      rel="noopener noreferrer"
      className={className || 'hover:underline'}
    >
      {label || displayUrl(url)}
    </a>
  );
}

export const ResumeRenderer: React.FC<ResumeRendererProps> = ({
  resume,
  showPageBreakGuide = false,
  className = '',
}) => {
  const { style, personalInfo, summary, education, workExperience, projects, skills, certifications, achievements, additional } = resume;
  const accent = style.accentColor || '#2563EB';
  const sp = SPACING_MAP[style.spacing] || SPACING_MAP.balanced;
  const fs = FONT_SIZE_MAP[style.fontSize] || FONT_SIZE_MAP.md;
  const fontStack =
    FONT_OPTIONS.find((f) => f.id === style.fontStyle)?.stack || FONT_OPTIONS[0].stack;
  const isTechMono = style.fontStyle === 'technical';

  const hasEducation = education.some((e) => e.institution || e.degree);
  const hasExperience = workExperience.some((w) => w.company || w.jobTitle);
  const hasProjects = projects.some((p) => p.name || p.description);
  const hasSkills =
    skills.technical.length > 0 ||
    skills.programmingLanguages.length > 0 ||
    skills.tools.length > 0 ||
    skills.soft.length > 0;
  const hasCertifications = certifications.some((c) => c.name);
  const hasAchievements = achievements.some((a) => a.trim().length > 0);
  const hasInternships = additional.internships.some((i) => i.organization || i.role);
  const hasVolunteer = additional.volunteer.some((v) => v.organization || v.role);
  const hasLanguages = additional.languages.length > 0;
  const hasExtracurricular = additional.extracurricular.length > 0;

  const contactItems: React.ReactNode[] = [];
  if (personalInfo.email) {
    contactItems.push(
      <a key="email" href={`mailto:${personalInfo.email}`} className="hover:underline">
        {personalInfo.email}
      </a>
    );
  }
  if (personalInfo.phone) contactItems.push(<span key="phone">{personalInfo.phone}</span>);
  if (personalInfo.location) contactItems.push(<span key="loc">{personalInfo.location}</span>);
  if (personalInfo.linkedin) {
    contactItems.push(<SafeLink key="li" url={personalInfo.linkedin} />);
  }
  if (personalInfo.github) {
    contactItems.push(<SafeLink key="gh" url={personalInfo.github} />);
  }
  if (personalInfo.portfolio) {
    contactItems.push(<SafeLink key="web" url={personalInfo.portfolio} />);
  }

  const renderSectionTitle = (label: string) => {
    if (style.templateId === 'corporate') {
      return (
        <div className="mb-2 border-b pb-1" style={{ borderColor: '#cbd5e1' }}>
          <h2
            className={`${fs.heading} font-bold tracking-[0.08em] uppercase`}
            style={{ color: accent, fontFamily: isTechMono ? 'var(--font-mono)' : undefined }}
          >
            {label}
          </h2>
        </div>
      );
    }
    if (style.templateId === 'minimalist') {
      return (
        <h2
          className={`${fs.heading} font-semibold tracking-[0.12em] uppercase text-slate-500 mb-2`}
          style={{ fontFamily: isTechMono ? 'var(--font-mono)' : undefined }}
        >
          {label}
        </h2>
      );
    }
    if (style.templateId === 'fresher') {
      return (
        <div className="flex items-center gap-2.5 mb-2">
          <h2
            className={`${fs.heading} font-bold tracking-[0.06em] uppercase shrink-0`}
            style={{ color: accent, fontFamily: isTechMono ? 'var(--font-mono)' : undefined }}
          >
            {label}
          </h2>
          <div className="h-[1px] flex-1 bg-slate-200" />
        </div>
      );
    }
    // modern & creative default
    return (
      <div className="mb-2 flex items-center gap-2">
        <h2
          className={`${fs.heading} font-bold tracking-[0.07em] uppercase`}
          style={{ color: accent, fontFamily: isTechMono ? 'var(--font-mono)' : undefined }}
        >
          {label}
        </h2>
        <div className="h-[1.5px] flex-1 opacity-25" style={{ backgroundColor: accent }} />
      </div>
    );
  };

  const SummaryBlock = summary.trim() ? (
    <section className="resume-section-avoid-break">
      {renderSectionTitle('Professional Summary')}
      <p className={`text-slate-700 ${sp.lineHeight}`}>{summary}</p>
    </section>
  ) : null;

  const ExperienceBlock = hasExperience ? (
    <section>
      {renderSectionTitle('Work Experience')}
      <div className={sp.itemGap}>
        {workExperience
          .filter((w) => w.company || w.jobTitle)
          .map((exp) => (
            <div key={exp.id} className="resume-section-avoid-break">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <span className="font-bold text-slate-900">{exp.jobTitle || 'Role'}</span>
                  {exp.company && (
                    <span className="text-slate-700 font-medium"> · {exp.company}</span>
                  )}
                </div>
                {exp.duration && (
                  <span
                    className="text-[10.5px] text-slate-500 tabular-nums shrink-0"
                    style={{ fontFamily: isTechMono ? 'var(--font-mono)' : undefined }}
                  >
                    {exp.duration}
                  </span>
                )}
              </div>
              {(exp.responsibilities.length > 0 || exp.achievements.length > 0) && (
                <ul className={`mt-1.5 list-disc pl-4 space-y-1 text-slate-700 ${sp.lineHeight}`}>
                  {exp.responsibilities
                    .filter((r) => r.trim())
                    .map((item, idx) => (
                      <li key={`r-${idx}`}>{item}</li>
                    ))}
                  {exp.achievements
                    .filter((a) => a.trim())
                    .map((item, idx) => (
                      <li key={`a-${idx}`} className="text-slate-800">
                        {item}
                      </li>
                    ))}
                </ul>
              )}
            </div>
          ))}
      </div>
    </section>
  ) : null;

  const EducationBlock = hasEducation ? (
    <section className="resume-section-avoid-break">
      {renderSectionTitle('Education')}
      <div className={sp.itemGap}>
        {education
          .filter((e) => e.institution || e.degree)
          .map((edu) => (
            <div key={edu.id} className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <div className="font-bold text-slate-900">
                  {edu.degree}
                  {edu.branch ? ` — ${edu.branch}` : ''}
                </div>
                <div className="text-slate-700">
                  {edu.institution}
                  {edu.score ? ` · ${edu.score}` : ''}
                </div>
              </div>
              {(edu.startYear || edu.graduationYear) && (
                <span
                  className="text-[10.5px] text-slate-500 tabular-nums shrink-0"
                  style={{ fontFamily: isTechMono ? 'var(--font-mono)' : undefined }}
                >
                  {[edu.startYear, edu.graduationYear].filter(Boolean).join(' – ')}
                </span>
              )}
            </div>
          ))}
      </div>
    </section>
  ) : null;

  const ProjectsBlock = hasProjects ? (
    <section>
      {renderSectionTitle('Projects')}
      <div className={sp.itemGap}>
        {projects
          .filter((p) => p.name || p.description)
          .map((proj) => (
            <div key={proj.id} className="resume-section-avoid-break">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="font-bold text-slate-900">
                  {proj.name}
                  {proj.technologies.length > 0 && (
                    <span className="font-normal text-slate-500">
                      {' '}
                      | {proj.technologies.join(', ')}
                    </span>
                  )}
                </div>
                {proj.link && (
                  <SafeLink
                    url={proj.link}
                    className="text-[10.5px] hover:underline shrink-0"
                  />
                )}
              </div>
              {proj.description && (
                <p className={`mt-0.5 text-slate-700 ${sp.lineHeight}`}>{proj.description}</p>
              )}
              {proj.keyContributions.filter((c) => c.trim()).length > 0 && (
                <ul className={`mt-1 list-disc pl-4 space-y-0.5 text-slate-700 ${sp.lineHeight}`}>
                  {proj.keyContributions
                    .filter((c) => c.trim())
                    .map((c, idx) => (
                      <li key={idx}>{c}</li>
                    ))}
                </ul>
              )}
            </div>
          ))}
      </div>
    </section>
  ) : null;

  const SkillsBlock = hasSkills ? (
    <section className="resume-section-avoid-break">
      {renderSectionTitle('Skills')}
      <div className="space-y-1 text-slate-700">
        {skills.programmingLanguages.length > 0 && (
          <div>
            <span className="font-semibold text-slate-900">Languages: </span>
            {skills.programmingLanguages.join(', ')}
          </div>
        )}
        {skills.technical.length > 0 && (
          <div>
            <span className="font-semibold text-slate-900">Technical: </span>
            {skills.technical.join(', ')}
          </div>
        )}
        {skills.tools.length > 0 && (
          <div>
            <span className="font-semibold text-slate-900">Tools & Frameworks: </span>
            {skills.tools.join(', ')}
          </div>
        )}
        {skills.soft.length > 0 && (
          <div>
            <span className="font-semibold text-slate-900">Core Competencies: </span>
            {skills.soft.join(', ')}
          </div>
        )}
      </div>
    </section>
  ) : null;

  const InternshipsBlock = hasInternships ? (
    <section className="resume-section-avoid-break">
      {renderSectionTitle('Internships')}
      <div className={sp.itemGap}>
        {additional.internships
          .filter((i) => i.organization || i.role)
          .map((intern) => (
            <div key={intern.id}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <span className="font-bold text-slate-900">{intern.role}</span>
                  {intern.organization && (
                    <span className="text-slate-700 font-medium"> · {intern.organization}</span>
                  )}
                </div>
                {intern.duration && (
                  <span className="text-[10.5px] text-slate-500 tabular-nums">{intern.duration}</span>
                )}
              </div>
              {intern.highlights && (
                <p className={`mt-1 text-slate-700 ${sp.lineHeight}`}>{intern.highlights}</p>
              )}
            </div>
          ))}
      </div>
    </section>
  ) : null;

  const CertificationsAchievementsBlock =
    hasCertifications || hasAchievements ? (
      <section className="resume-section-avoid-break">
        {renderSectionTitle(
          hasCertifications && hasAchievements
            ? 'Certifications & Achievements'
            : hasCertifications
            ? 'Certifications'
            : 'Achievements & Awards'
        )}
        <div className="space-y-1.5 text-slate-700">
          {certifications
            .filter((c) => c.name)
            .map((cert) => (
              <div key={cert.id} className="flex items-baseline justify-between gap-2">
                <div>
                  <span className="font-semibold text-slate-900">{cert.name}</span>
                  {cert.issuer && <span className="text-slate-600"> — {cert.issuer}</span>}
                </div>
                {cert.date && (
                  <span className="text-[10.5px] text-slate-500 tabular-nums shrink-0">{cert.date}</span>
                )}
              </div>
            ))}
          {hasAchievements && (
            <ul className={`list-disc pl-4 space-y-0.5 ${sp.lineHeight}`}>
              {achievements
                .filter((a) => a.trim())
                .map((ach, idx) => (
                  <li key={idx}>{ach}</li>
                ))}
            </ul>
          )}
        </div>
      </section>
    ) : null;

  const AdditionalBlock =
    hasVolunteer || hasLanguages || hasExtracurricular ? (
      <section className="resume-section-avoid-break">
        {renderSectionTitle('Additional Information')}
        <div className="space-y-2 text-slate-700">
          {hasVolunteer &&
            additional.volunteer
              .filter((v) => v.organization || v.role)
              .map((vol) => (
                <div key={vol.id}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-slate-900">
                      {vol.role} · {vol.organization}
                    </span>
                    {vol.duration && (
                      <span className="text-[10.5px] text-slate-500 tabular-nums">{vol.duration}</span>
                    )}
                  </div>
                  {vol.description && <p className={sp.lineHeight}>{vol.description}</p>}
                </div>
              ))}
          {hasLanguages && (
            <div>
              <span className="font-semibold text-slate-900">Languages: </span>
              {additional.languages.join(', ')}
            </div>
          )}
          {hasExtracurricular && (
            <div>
              <span className="font-semibold text-slate-900">Extracurricular Activities: </span>
              {additional.extracurricular.join(' · ')}
            </div>
          )}
        </div>
      </section>
    ) : null;

  // Creative Two-Column Template
  if (style.templateId === 'creative') {
    return (
      <div
        className={`relative bg-white text-slate-900 w-[794px] min-h-[1123px] ${fs.base} overflow-hidden ${className}`}
        style={{ fontFamily: fontStack }}
      >
        <div className="grid grid-cols-12 min-h-[1123px]">
          {/* Left Rail */}
          <aside
            className="col-span-4 p-7 text-slate-800 border-r border-slate-200/80 flex flex-col gap-5"
            style={{ backgroundColor: `${accent}0D` }}
          >
            <div>
              <h1
                className={`${fs.name} font-extrabold tracking-tight leading-tight`}
                style={{ color: accent }}
              >
                {personalInfo.fullName || 'Your Full Name'}
              </h1>
              {personalInfo.professionalTitle && (
                <p className={`${fs.sub} font-medium text-slate-700 mt-1.5`}>
                  {personalInfo.professionalTitle}
                </p>
              )}
            </div>

            {contactItems.length > 0 && (
              <div className="space-y-1.5 text-[10.5px] text-slate-700 break-all">
                <h2
                  className="text-[10.5px] font-bold uppercase tracking-[0.1em] mb-1.5"
                  style={{ color: accent }}
                >
                  Contact
                </h2>
                {contactItems.map((item, i) => (
                  <div key={i}>{item}</div>
                ))}
              </div>
            )}

            {hasSkills && (
              <div className="space-y-2.5 text-[10.5px]">
                <h2
                  className="text-[10.5px] font-bold uppercase tracking-[0.1em]"
                  style={{ color: accent }}
                >
                  Skills
                </h2>
                {skills.programmingLanguages.length > 0 && (
                  <div>
                    <div className="font-semibold text-slate-900 mb-0.5">Languages</div>
                    <div className="text-slate-700 leading-snug">
                      {skills.programmingLanguages.join(', ')}
                    </div>
                  </div>
                )}
                {skills.technical.length > 0 && (
                  <div>
                    <div className="font-semibold text-slate-900 mb-0.5">Technical</div>
                    <div className="text-slate-700 leading-snug">{skills.technical.join(', ')}</div>
                  </div>
                )}
                {skills.tools.length > 0 && (
                  <div>
                    <div className="font-semibold text-slate-900 mb-0.5">Tools</div>
                    <div className="text-slate-700 leading-snug">{skills.tools.join(', ')}</div>
                  </div>
                )}
                {skills.soft.length > 0 && (
                  <div>
                    <div className="font-semibold text-slate-900 mb-0.5">Soft Skills</div>
                    <div className="text-slate-700 leading-snug">{skills.soft.join(', ')}</div>
                  </div>
                )}
              </div>
            )}

            {hasCertifications && (
              <div className="space-y-1.5 text-[10.5px]">
                <h2
                  className="text-[10.5px] font-bold uppercase tracking-[0.1em]"
                  style={{ color: accent }}
                >
                  Certifications
                </h2>
                {certifications
                  .filter((c) => c.name)
                  .map((cert) => (
                    <div key={cert.id}>
                      <div className="font-semibold text-slate-900">{cert.name}</div>
                      <div className="text-slate-600">
                        {[cert.issuer, cert.date].filter(Boolean).join(' · ')}
                      </div>
                    </div>
                  ))}
              </div>
            )}

            {hasLanguages && (
              <div className="space-y-1 text-[10.5px]">
                <h2
                  className="text-[10.5px] font-bold uppercase tracking-[0.1em]"
                  style={{ color: accent }}
                >
                  Languages
                </h2>
                <div className="text-slate-700">{additional.languages.join(', ')}</div>
              </div>
            )}
          </aside>

          {/* Main Column */}
          <main className={`col-span-8 p-8 ${sp.sectionGap}`}>
            {SummaryBlock}
            {ExperienceBlock}
            {InternshipsBlock}
            {ProjectsBlock}
            {EducationBlock}
            {hasAchievements && (
              <section className="resume-section-avoid-break">
                {renderSectionTitle('Achievements & Awards')}
                <ul className={`list-disc pl-4 space-y-1 text-slate-700 ${sp.lineHeight}`}>
                  {achievements
                    .filter((a) => a.trim())
                    .map((ach, idx) => (
                      <li key={idx}>{ach}</li>
                    ))}
                </ul>
              </section>
            )}
            {(hasVolunteer || hasExtracurricular) && (
              <section className="resume-section-avoid-break">
                {renderSectionTitle('Leadership & Activities')}
                <div className="space-y-2 text-slate-700">
                  {additional.volunteer
                    .filter((v) => v.organization || v.role)
                    .map((vol) => (
                      <div key={vol.id}>
                        <div className="font-semibold text-slate-900">
                          {vol.role} · {vol.organization}
                          {vol.duration ? ` (${vol.duration})` : ''}
                        </div>
                        {vol.description && <p className={sp.lineHeight}>{vol.description}</p>}
                      </div>
                    ))}
                  {hasExtracurricular && (
                    <div>{additional.extracurricular.join(' · ')}</div>
                  )}
                </div>
              </section>
            )}
          </main>
        </div>

        {showPageBreakGuide && (
          <div
            className="no-print pointer-events-none absolute left-0 right-0 border-t border-dashed border-slate-300 flex justify-end pr-3"
            style={{ top: '1123px' }}
          >
            <span className="text-[10px] text-slate-400 bg-white px-1.5 -mt-2">Page 2 boundary</span>
          </div>
        )}
      </div>
    );
  }

  // Single-column variants: Modern, Minimalist, Corporate, Fresher
  const isCenteredHeader = style.templateId === 'corporate';

  return (
    <div
      className={`relative bg-white text-slate-900 w-[794px] min-h-[1123px] ${sp.pagePad} ${fs.base} ${className}`}
      style={{ fontFamily: fontStack }}
    >
      {/* Top accent bar for Modern template only */}
      {style.templateId === 'modern' && (
        <div
          className="absolute top-0 left-0 right-0 h-1.5"
          style={{ backgroundColor: accent }}
        />
      )}

      {/* Header */}
      <header
        className={`pb-4 mb-5 ${
          style.templateId === 'minimalist' ? 'border-b border-slate-200' : 'border-b border-slate-200'
        } ${isCenteredHeader ? 'text-center' : ''}`}
      >
        <h1
          className={`${fs.name} font-bold tracking-tight text-slate-900`}
          style={{ color: style.templateId === 'minimalist' ? '#0f172a' : accent }}
        >
          {personalInfo.fullName || 'Your Full Name'}
        </h1>
        {personalInfo.professionalTitle && (
          <p className={`${fs.sub} font-medium text-slate-600 mt-0.5`}>
            {personalInfo.professionalTitle}
          </p>
        )}
        {contactItems.length > 0 && (
          <div
            className={`mt-2.5 flex flex-wrap gap-x-2.5 gap-y-1 text-[10.5px] text-slate-600 ${
              isCenteredHeader ? 'justify-center' : ''
            }`}
          >
            {contactItems.map((item, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <span className="text-slate-300" aria-hidden="true">·</span>}
                <span>{item}</span>
              </React.Fragment>
            ))}
          </div>
        )}
      </header>

      {/* Body Sections Ordered by Template Strategy */}
      <div className={sp.sectionGap}>
        {style.templateId === 'fresher' ? (
          <>
            {SummaryBlock}
            {EducationBlock}
            {SkillsBlock}
            {ProjectsBlock}
            {InternshipsBlock}
            {ExperienceBlock}
            {CertificationsAchievementsBlock}
            {AdditionalBlock}
          </>
        ) : style.templateId === 'corporate' ? (
          <>
            {SummaryBlock}
            {ExperienceBlock}
            {EducationBlock}
            {SkillsBlock}
            {ProjectsBlock}
            {InternshipsBlock}
            {CertificationsAchievementsBlock}
            {AdditionalBlock}
          </>
        ) : (
          <>
            {SummaryBlock}
            {ExperienceBlock}
            {ProjectsBlock}
            {SkillsBlock}
            {EducationBlock}
            {InternshipsBlock}
            {CertificationsAchievementsBlock}
            {AdditionalBlock}
          </>
        )}
      </div>

      {showPageBreakGuide && (
        <div
          className="no-print pointer-events-none absolute left-0 right-0 border-t border-dashed border-slate-300 flex justify-end pr-3"
          style={{ top: '1123px' }}
        >
          <span className="text-[10px] text-slate-400 bg-white px-1.5 -mt-2">
            A4 Page 1 / Page 2 boundary
          </span>
        </div>
      )}
    </div>
  );
};
