import { jsPDF } from 'jspdf';
import type { ResumeData } from '../types/resume';
import { displayUrl } from './storage';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [37, 99, 235];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function mixWithWhite(rgb: [number, number, number], ratio = 0.94): [number, number, number] {
  return [
    Math.round(rgb[0] * (1 - ratio) + 255 * ratio),
    Math.round(rgb[1] * (1 - ratio) + 255 * ratio),
    Math.round(rgb[2] * (1 - ratio) + 255 * ratio),
  ];
}

export function exportResumeToPdf(resume: ResumeData): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const accentRgb = hexToRgb(resume.style.accentColor || '#2563EB');
  const darkRgb: [number, number, number] = [15, 23, 42];
  const bodyRgb: [number, number, number] = [51, 65, 85];
  const mutedRgb: [number, number, number] = [100, 116, 139];
  const ruleRgb: [number, number, number] = [203, 213, 225];

  const baseFont = resume.style.fontStyle === 'serif' ? 'times' : 'helvetica';
  const sizeOffset =
    resume.style.fontSize === 'sm' ? -0.8 : resume.style.fontSize === 'lg' ? 0.8 : 0;
  const bodySize = 9.5 + sizeOffset;
  const headingSize = 10 + sizeOffset;
  const nameSize = 20 + sizeOffset * 1.5;
  const lineH = resume.style.spacing === 'compact' ? 4.3 : resume.style.spacing === 'spacious' ? 5.2 : 4.7;
  const sectionGap = resume.style.spacing === 'compact' ? 4.5 : resume.style.spacing === 'spacious' ? 7 : 5.6;

  const isCreative = resume.style.templateId === 'creative';
  const isModern = resume.style.templateId === 'modern';
  const isCorporate = resume.style.templateId === 'corporate';
  const isMinimalist = resume.style.templateId === 'minimalist';
  const isFresher = resume.style.templateId === 'fresher';

  const marginX = isCreative ? 12 : 16;
  const marginTop = 16;
  const marginBottom = 16;

  // Creative two-column background tint helper
  const drawCreativeRailBg = () => {
    const railWidth = 66;
    const tint = mixWithWhite(accentRgb, 0.94);
    doc.setFillColor(tint[0], tint[1], tint[2]);
    doc.rect(0, 0, railWidth, pageHeight, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.25);
    doc.line(railWidth, 0, railWidth, pageHeight);
  };

  if (isCreative) {
    drawCreativeRailBg();
  } else if (isModern) {
    doc.setFillColor(accentRgb[0], accentRgb[1], accentRgb[2]);
    doc.rect(0, 0, pageWidth, 2.5, 'F');
  }

  let y = isModern ? marginTop + 2 : marginTop;
  const contentX = isCreative ? 74 : marginX;
  const contentWidth = isCreative ? pageWidth - 74 - 14 : pageWidth - marginX * 2;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - marginBottom) {
      doc.addPage('a4', 'portrait');
      if (isCreative) {
        drawCreativeRailBg();
      }
      y = marginTop;
    }
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(12);
    doc.setFont(baseFont, 'bold');
    doc.setFontSize(headingSize);
    if (isMinimalist) {
      doc.setTextColor(mutedRgb[0], mutedRgb[1], mutedRgb[2]);
    } else {
      doc.setTextColor(accentRgb[0], accentRgb[1], accentRgb[2]);
    }
    const label = title.toUpperCase();
    doc.text(label, contentX, y);

    if (isCorporate) {
      doc.setDrawColor(ruleRgb[0], ruleRgb[1], ruleRgb[2]);
      doc.setLineWidth(0.3);
      doc.line(contentX, y + 1.5, contentX + contentWidth, y + 1.5);
      y += 5.5;
    } else if (isMinimalist) {
      y += 4.5;
    } else {
      const textWidth = doc.getTextWidth(label);
      doc.setDrawColor(accentRgb[0], accentRgb[1], accentRgb[2]);
      doc.setLineWidth(0.25);
      const lineStart = contentX + textWidth + 3;
      if (lineStart < contentX + contentWidth) {
        doc.line(lineStart, y - 1, contentX + contentWidth, y - 1);
      }
      y += 4.8;
    }
  };

  const drawWrappedText = (text: string, x: number, width: number, rgb = bodyRgb, fontStyle: 'normal' | 'bold' = 'normal', size = bodySize) => {
    if (!text.trim()) return;
    doc.setFont(baseFont, fontStyle);
    doc.setFontSize(size);
    doc.setTextColor(rgb[0], rgb[1], rgb[2]);
    const lines = doc.splitTextToSize(text.trim(), width) as string[];
    for (const line of lines) {
      ensureSpace(lineH);
      doc.text(line, x, y);
      y += lineH;
    }
  };

  const drawBullets = (items: string[]) => {
    const clean = items.map((s) => s.trim()).filter(Boolean);
    doc.setFont(baseFont, 'normal');
    doc.setFontSize(bodySize);
    doc.setTextColor(bodyRgb[0], bodyRgb[1], bodyRgb[2]);
    for (const item of clean) {
      const wrapped = doc.splitTextToSize(item, contentWidth - 5) as string[];
      ensureSpace(wrapped.length * lineH + 1);
      doc.text('•', contentX + 1, y);
      for (let i = 0; i < wrapped.length; i++) {
        doc.text(wrapped[i], contentX + 4.5, y);
        y += lineH;
      }
    }
  };

  // Render Header
  const { personalInfo } = resume;
  const contactParts = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.location,
    personalInfo.linkedin ? displayUrl(personalInfo.linkedin) : '',
    personalInfo.github ? displayUrl(personalInfo.github) : '',
    personalInfo.portfolio ? displayUrl(personalInfo.portfolio) : '',
  ].filter(Boolean);

  if (isCreative) {
    // Draw left sidebar content on Page 1
    let railY = marginTop;
    const railX = 10;
    const railW = 48;

    doc.setFont(baseFont, 'bold');
    doc.setFontSize(17);
    doc.setTextColor(accentRgb[0], accentRgb[1], accentRgb[2]);
    const nameLines = doc.splitTextToSize(personalInfo.fullName || 'Your Name', railW) as string[];
    for (const nl of nameLines) {
      doc.text(nl, railX, railY);
      railY += 6.5;
    }

    if (personalInfo.professionalTitle) {
      doc.setFont(baseFont, 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(bodyRgb[0], bodyRgb[1], bodyRgb[2]);
      const titleLines = doc.splitTextToSize(personalInfo.professionalTitle, railW) as string[];
      for (const tl of titleLines) {
        doc.text(tl, railX, railY);
        railY += 4.5;
      }
    }
    railY += 4;

    const drawRailSection = (heading: string, lines: string[]) => {
      if (lines.length === 0) return;
      doc.setFont(baseFont, 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(accentRgb[0], accentRgb[1], accentRgb[2]);
      doc.text(heading.toUpperCase(), railX, railY);
      railY += 4.2;

      doc.setFont(baseFont, 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(bodyRgb[0], bodyRgb[1], bodyRgb[2]);
      for (const item of lines) {
        const wrapped = doc.splitTextToSize(item, railW) as string[];
        for (const w of wrapped) {
          if (railY < pageHeight - 14) {
            doc.text(w, railX, railY);
            railY += 4;
          }
        }
      }
      railY += 4;
    };

    drawRailSection('Contact', contactParts);
    const skillLines: string[] = [];
    if (resume.skills.programmingLanguages.length) {
      skillLines.push(`Languages: ${resume.skills.programmingLanguages.join(', ')}`);
    }
    if (resume.skills.technical.length) {
      skillLines.push(`Technical: ${resume.skills.technical.join(', ')}`);
    }
    if (resume.skills.tools.length) {
      skillLines.push(`Tools: ${resume.skills.tools.join(', ')}`);
    }
    if (resume.skills.soft.length) {
      skillLines.push(`Soft: ${resume.skills.soft.join(', ')}`);
    }
    drawRailSection('Skills', skillLines);

    const certLines = resume.certifications
      .filter((c) => c.name)
      .map((c) => [c.name, c.issuer, c.date].filter(Boolean).join(' · '));
    drawRailSection('Certifications', certLines);
    drawRailSection('Languages', resume.additional.languages);
  } else {
    // Standard full-width header
    const align = isCorporate ? 'center' : 'left';
    const headerX = isCorporate ? pageWidth / 2 : contentX;

    doc.setFont(baseFont, 'bold');
    doc.setFontSize(nameSize);
    if (isMinimalist) {
      doc.setTextColor(darkRgb[0], darkRgb[1], darkRgb[2]);
    } else {
      doc.setTextColor(accentRgb[0], accentRgb[1], accentRgb[2]);
    }
    doc.text(personalInfo.fullName || 'Your Full Name', headerX, y, { align });
    y += 6.2;

    if (personalInfo.professionalTitle) {
      doc.setFont(baseFont, 'normal');
      doc.setFontSize(11 + sizeOffset);
      doc.setTextColor(bodyRgb[0], bodyRgb[1], bodyRgb[2]);
      doc.text(personalInfo.professionalTitle, headerX, y, { align });
      y += 5;
    }

    if (contactParts.length > 0) {
      doc.setFont(baseFont, 'normal');
      doc.setFontSize(8.8 + sizeOffset * 0.5);
      doc.setTextColor(mutedRgb[0], mutedRgb[1], mutedRgb[2]);
      const contactLine = contactParts.join('  ·  ');
      const wrapped = doc.splitTextToSize(contactLine, contentWidth) as string[];
      for (const wl of wrapped) {
        doc.text(wl, headerX, y, { align });
        y += 4.2;
      }
    }

    doc.setDrawColor(ruleRgb[0], ruleRgb[1], ruleRgb[2]);
    doc.setLineWidth(0.3);
    doc.line(contentX, y + 1, contentX + contentWidth, y + 1);
    y += 6.5;
  }

  // Section renderers
  const renderSummary = () => {
    if (!resume.summary.trim()) return;
    drawSectionHeading('Professional Summary');
    drawWrappedText(resume.summary, contentX, contentWidth);
    y += sectionGap;
  };

  const renderExperience = () => {
    const items = resume.workExperience.filter((w) => w.company || w.jobTitle);
    if (items.length === 0) return;
    drawSectionHeading('Work Experience');
    for (const exp of items) {
      ensureSpace(14);
      doc.setFont(baseFont, 'bold');
      doc.setFontSize(bodySize + 0.4);
      doc.setTextColor(darkRgb[0], darkRgb[1], darkRgb[2]);
      const titleLine = [exp.jobTitle, exp.company].filter(Boolean).join(' · ');
      doc.text(titleLine, contentX, y);
      if (exp.duration) {
        doc.setFont(baseFont, 'normal');
        doc.setFontSize(bodySize - 0.6);
        doc.setTextColor(mutedRgb[0], mutedRgb[1], mutedRgb[2]);
        doc.text(exp.duration, contentX + contentWidth, y, { align: 'right' });
      }
      y += lineH + 0.5;
      drawBullets([...exp.responsibilities, ...exp.achievements]);
      y += 2.5;
    }
    y += sectionGap - 2;
  };

  const renderEducation = () => {
    const items = resume.education.filter((e) => e.institution || e.degree);
    if (items.length === 0) return;
    drawSectionHeading('Education');
    for (const edu of items) {
      ensureSpace(12);
      doc.setFont(baseFont, 'bold');
      doc.setFontSize(bodySize + 0.3);
      doc.setTextColor(darkRgb[0], darkRgb[1], darkRgb[2]);
      const degLine = [edu.degree, edu.branch].filter(Boolean).join(' — ');
      doc.text(degLine || edu.institution, contentX, y);
      const years = [edu.startYear, edu.graduationYear].filter(Boolean).join(' – ');
      if (years) {
        doc.setFont(baseFont, 'normal');
        doc.setFontSize(bodySize - 0.6);
        doc.setTextColor(mutedRgb[0], mutedRgb[1], mutedRgb[2]);
        doc.text(years, contentX + contentWidth, y, { align: 'right' });
      }
      y += lineH;
      const subLine = [edu.institution, edu.score].filter(Boolean).join(' · ');
      if (subLine) {
        drawWrappedText(subLine, contentX, contentWidth, bodyRgb);
      }
      y += 1.5;
    }
    y += sectionGap - 1;
  };

  const renderProjects = () => {
    const items = resume.projects.filter((p) => p.name || p.description);
    if (items.length === 0) return;
    drawSectionHeading('Projects');
    for (const proj of items) {
      ensureSpace(14);
      doc.setFont(baseFont, 'bold');
      doc.setFontSize(bodySize + 0.3);
      doc.setTextColor(darkRgb[0], darkRgb[1], darkRgb[2]);
      const techSuffix = proj.technologies.length ? ` | ${proj.technologies.join(', ')}` : '';
      const headingText = `${proj.name}${techSuffix}`;
      const maxTitleW = proj.link ? contentWidth - 42 : contentWidth;
      const wrappedTitle = doc.splitTextToSize(headingText, maxTitleW) as string[];
      doc.text(wrappedTitle[0], contentX, y);
      if (proj.link) {
        doc.setFont(baseFont, 'normal');
        doc.setFontSize(bodySize - 0.8);
        doc.setTextColor(accentRgb[0], accentRgb[1], accentRgb[2]);
        doc.text(displayUrl(proj.link).slice(0, 34), contentX + contentWidth, y, { align: 'right' });
      }
      y += lineH;
      if (wrappedTitle.length > 1) {
        for (let i = 1; i < wrappedTitle.length; i++) {
          doc.setFont(baseFont, 'bold');
          doc.setFontSize(bodySize + 0.2);
          doc.setTextColor(darkRgb[0], darkRgb[1], darkRgb[2]);
          doc.text(wrappedTitle[i], contentX, y);
          y += lineH;
        }
      }
      if (proj.description) {
        drawWrappedText(proj.description, contentX, contentWidth);
      }
      drawBullets(proj.keyContributions);
      y += 2;
    }
    y += sectionGap - 1.5;
  };

  const renderSkills = () => {
    if (isCreative) return;
    const rows: [string, string[]][] = [
      ['Languages: ', resume.skills.programmingLanguages],
      ['Technical: ', resume.skills.technical],
      ['Tools & Frameworks: ', resume.skills.tools],
      ['Core Competencies: ', resume.skills.soft],
    ].filter(([, arr]) => arr.length > 0) as [string, string[]][];
    if (rows.length === 0) return;

    drawSectionHeading('Skills');
    for (const [label, arr] of rows) {
      drawWrappedText(`${label}${arr.join(', ')}`, contentX, contentWidth);
    }
    y += sectionGap - 1;
  };

  const renderInternships = () => {
    const items = resume.additional.internships.filter((i) => i.organization || i.role);
    if (items.length === 0) return;
    drawSectionHeading('Internships');
    for (const intern of items) {
      ensureSpace(12);
      doc.setFont(baseFont, 'bold');
      doc.setFontSize(bodySize + 0.3);
      doc.setTextColor(darkRgb[0], darkRgb[1], darkRgb[2]);
      doc.text([intern.role, intern.organization].filter(Boolean).join(' · '), contentX, y);
      if (intern.duration) {
        doc.setFont(baseFont, 'normal');
        doc.setFontSize(bodySize - 0.6);
        doc.setTextColor(mutedRgb[0], mutedRgb[1], mutedRgb[2]);
        doc.text(intern.duration, contentX + contentWidth, y, { align: 'right' });
      }
      y += lineH;
      if (intern.highlights) {
        drawWrappedText(intern.highlights, contentX, contentWidth);
      }
      y += 2;
    }
    y += sectionGap - 1;
  };

  const renderCertificationsAndAchievements = () => {
    const certs = isCreative ? [] : resume.certifications.filter((c) => c.name);
    const achs = resume.achievements.filter((a) => a.trim());
    if (certs.length === 0 && achs.length === 0) return;
    drawSectionHeading(
      certs.length > 0 && achs.length > 0
        ? 'Certifications & Achievements'
        : certs.length > 0
        ? 'Certifications'
        : 'Achievements & Awards'
    );
    for (const c of certs) {
      ensureSpace(6);
      doc.setFont(baseFont, 'bold');
      doc.setFontSize(bodySize);
      doc.setTextColor(darkRgb[0], darkRgb[1], darkRgb[2]);
      const leftText = c.issuer ? `${c.name} — ${c.issuer}` : c.name;
      doc.text(leftText, contentX, y);
      if (c.date) {
        doc.setFont(baseFont, 'normal');
        doc.setFontSize(bodySize - 0.6);
        doc.setTextColor(mutedRgb[0], mutedRgb[1], mutedRgb[2]);
        doc.text(c.date, contentX + contentWidth, y, { align: 'right' });
      }
      y += lineH;
    }
    if (achs.length > 0) {
      drawBullets(achs);
    }
    y += sectionGap - 1;
  };

  const renderAdditional = () => {
    const vols = resume.additional.volunteer.filter((v) => v.organization || v.role);
    const langs = isCreative ? [] : resume.additional.languages;
    const extras = resume.additional.extracurricular;
    if (vols.length === 0 && langs.length === 0 && extras.length === 0) return;

    drawSectionHeading('Additional Information');
    for (const v of vols) {
      ensureSpace(10);
      doc.setFont(baseFont, 'bold');
      doc.setFontSize(bodySize);
      doc.setTextColor(darkRgb[0], darkRgb[1], darkRgb[2]);
      doc.text([v.role, v.organization].filter(Boolean).join(' · '), contentX, y);
      if (v.duration) {
        doc.setFont(baseFont, 'normal');
        doc.setFontSize(bodySize - 0.6);
        doc.setTextColor(mutedRgb[0], mutedRgb[1], mutedRgb[2]);
        doc.text(v.duration, contentX + contentWidth, y, { align: 'right' });
      }
      y += lineH;
      if (v.description) drawWrappedText(v.description, contentX, contentWidth);
      y += 1.5;
    }
    if (langs.length > 0) {
      drawWrappedText(`Languages: ${langs.join(', ')}`, contentX, contentWidth);
    }
    if (extras.length > 0) {
      drawWrappedText(`Extracurricular Activities: ${extras.join(' · ')}`, contentX, contentWidth);
    }
  };

  // Ordered per template strategy
  if (isFresher) {
    renderSummary();
    renderEducation();
    renderSkills();
    renderProjects();
    renderInternships();
    renderExperience();
    renderCertificationsAndAchievements();
    renderAdditional();
  } else if (isCorporate) {
    renderSummary();
    renderExperience();
    renderEducation();
    renderSkills();
    renderProjects();
    renderInternships();
    renderCertificationsAndAchievements();
    renderAdditional();
  } else {
    renderSummary();
    renderExperience();
    renderInternships();
    renderProjects();
    renderSkills();
    renderEducation();
    renderCertificationsAndAchievements();
    renderAdditional();
  }

  // Page numbers if multi-page
  const totalPages = doc.getNumberOfPages();
  if (totalPages > 1) {
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFont(baseFont, 'normal');
      doc.setFontSize(8);
      doc.setTextColor(mutedRgb[0], mutedRgb[1], mutedRgb[2]);
      doc.text(`Page ${i} of ${totalPages}`, pageWidth - 16, pageHeight - 8, { align: 'right' });
    }
  }

  const safeFileName = (resume.personalInfo.fullName || resume.title || 'resume')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  doc.save(`${safeFileName || 'resume'}.pdf`);
}
