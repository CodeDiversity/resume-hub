/**
 * Minimal HTML Template
 *
 * HTML/Tailwind implementation of the Minimal resume template.
 * Features clean, minimalist design with ample whitespace and simple typography.
 */

import React from 'react';
import type { TemplateProps } from '@/features/resumes/utils/templateRegistry';
import { formatDate } from '@/utils/dateFormatter';
import { WORK_HISTORY_TITLE } from '@/features/resumes/utils/resumeRenderModel';
import { resolveTemplateHeader } from '@/features/resumes/utils/templateHeader';

interface MinimalHtmlProps extends Omit<TemplateProps, 'stylingTokens'> {
  themeColor?: string;
  fontFamily?: string;
}

const groupSkillsByCategory = (skills: { name: string; category?: string }[]) => {
  const grouped: Record<string, typeof skills> = {};
  skills.forEach((skill) => {
    const category = skill.category || 'Other';
    if (!grouped[category]) {
      grouped[category] = [];
    }
    grouped[category].push(skill);
  });
  return grouped;
};

export const MinimalHtml: React.FC<MinimalHtmlProps> = ({
  name,
  email,
  phone,
  address,
  header,
  job,
  visibleSections,
  sectionBullets,
  workHistory,
  skills = [],
  projects = [],
  education = [],
  training = [],
  fontFamily = 'Georgia',
}) => {
  const styles = {
    container: {
      fontFamily: fontFamily,
      color: '#111111',
      lineHeight: 1.7,
      maxWidth: '700px',
      margin: '0 auto',
    },
    header: {
      textAlign: 'left' as const,
      padding: '40px 24px 28px',
      borderBottom: '1px solid #e5e5e5',
      marginBottom: '32px',
    },
    name: {
      fontSize: '34px',
      fontWeight: 500,
      letterSpacing: '0.02em',
      marginBottom: '10px',
    },
    contact: {
      fontSize: '14px',
      color: '#666666',
      wordBreak: 'break-word' as const,
      overflowWrap: 'break-word' as const,
    },
    eyebrow: {
      fontSize: '11px',
      textTransform: 'uppercase' as const,
      letterSpacing: '0.28em',
      color: '#9ca3af',
      marginBottom: '10px',
    },
    sectionTitle: {
      fontSize: '13px',
      fontWeight: 500,
      textTransform: 'uppercase' as const,
      letterSpacing: '3px',
      color: '#666666',
      marginBottom: '18px',
      marginTop: '40px',
    },
    jobTitle: {
      fontSize: '16px',
      fontWeight: 500,
      color: '#111111',
    },
    company: {
      fontSize: '15px',
      color: '#444444',
      fontStyle: 'italic' as const,
    },
    date: {
      fontSize: '13px',
      color: '#888888',
      marginTop: '2px',
    },
    bullet: {
      fontSize: '15px',
      color: '#333333',
      marginBottom: '8px',
    },
    skillCategory: {
      fontWeight: 500,
      color: '#111111',
    },
  };

  const resolvedHeader = resolveTemplateHeader({
    name,
    email,
    phone,
    address,
    job,
    header,
  });

  return (
    <div style={styles.container} className="p-8">
      <header style={styles.header}>
        <div style={styles.eyebrow}>Selected Profile</div>
        {resolvedHeader.displayName && (
          <h1 style={styles.name}>{resolvedHeader.displayName}</h1>
        )}
        {resolvedHeader.contacts.length > 0 && (
          <div style={styles.contact}>
            {resolvedHeader.contacts.map((contact, index) => (
              <React.Fragment key={contact.key}>
                {contact.href ? (
                  <a
                    href={contact.href}
                    target={contact.key === 'linkedin' || contact.key === 'website' ? '_blank' : undefined}
                    rel={contact.key === 'linkedin' || contact.key === 'website' ? 'noreferrer' : undefined}
                    style={{ color: 'inherit', textDecoration: 'none' }}
                  >
                    {contact.text}
                  </a>
                ) : (
                  <span>{contact.text}</span>
                )}
                {index < resolvedHeader.contacts.length - 1 && <span> &nbsp;·&nbsp; </span>}
              </React.Fragment>
            ))}
          </div>
        )}
        {resolvedHeader.title && (
          <div style={{ ...styles.contact, marginTop: '8px', wordBreak: 'break-word' as const, overflowWrap: 'break-word' as const }}>
            {resolvedHeader.title}
            {resolvedHeader.company && ` · ${resolvedHeader.company}`}
          </div>
        )}
      </header>

      {visibleSections.map((section, idx) => {
        if (section.title === WORK_HISTORY_TITLE) {
          return (
            <section key={idx}>
              <h2 style={styles.sectionTitle}>{section.title}</h2>
              {workHistory.map((item) => (
                <div key={item.id} style={{ marginBottom: '24px' }}>
                  <div style={{ marginBottom: '8px' }}>
                    <span style={styles.jobTitle}>{item.title}</span>
                    {item.company && (
                      <span style={{ ...styles.company, marginLeft: '8px' }}>{item.company}</span>
                    )}
                  </div>
                  <div style={styles.date}>
                    {formatDate(item.startDate)} — {item.endDate ? formatDate(item.endDate) : 'Present'}
                  </div>
                  {item.bullets && item.bullets.length > 0 && (
                    <ul style={{ marginTop: '12px', paddingLeft: '20px', marginBottom: 0 }}>
                      {item.bullets.map((bullet) => (
                        <li key={bullet.id} style={styles.bullet}>
                          {bullet.text}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </section>
          );
        }

        if (section.title === 'Projects') {
          return (
            <section key={idx}>
              <h2 style={styles.sectionTitle}>Projects</h2>
              {projects.map((project) => (
                <div key={project.id} style={{ marginBottom: '24px' }}>
                  <div>
                    <span style={styles.jobTitle}>{project.name}</span>
                  </div>
                  {(project.startDate || project.endDate) && (
                    <div style={styles.date}>
                      {project.startDate && formatDate(project.startDate)}
                      {project.startDate && project.endDate && ' — '}
                      {project.endDate ? formatDate(project.endDate) : project.startDate ? 'Present' : ''}
                    </div>
                  )}
                  {project.description && (
                    <p style={{ ...styles.bullet, marginTop: '8px' }}>{project.description}</p>
                  )}
                  {project.highlights && project.highlights.length > 0 && (
                    <ul style={{ marginTop: '8px', paddingLeft: '20px', marginBottom: 0 }}>
                      {project.highlights.map((highlight, hIdx) => (
                        <li key={hIdx} style={styles.bullet}>
                          {highlight}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </section>
          );
        }

        if (section.title === 'Skills') {
          const groupedSkills = groupSkillsByCategory(skills);
          return (
            <section key={idx}>
              <h2 style={styles.sectionTitle}>Skills</h2>
              {Object.entries(groupedSkills).map(([category, categorySkills]) => (
                <div key={category} style={{ marginBottom: '12px' }}>
                  <span style={styles.skillCategory}>{category}</span>
                  <span style={{ color: '#444444' }}>
                    {' '}
                    — {categorySkills.map((s) => s.name).join(', ')}
                  </span>
                </div>
              ))}
            </section>
          );
        }

        if (section.title === 'Education') {
          return (
            <section key={idx}>
              <h2 style={styles.sectionTitle}>Education</h2>
              {education.map((entry) => (
                <div key={entry.id} style={{ marginBottom: '20px' }}>
                  <div style={styles.jobTitle}>{entry.institution}</div>
                  <div style={{ fontSize: '15px', color: '#444444', fontStyle: 'italic' as const }}>
                    {entry.degree}
                    {entry.fieldOfStudy && ` in ${entry.fieldOfStudy}`}
                  </div>
                  {entry.startDate && (
                    <div style={styles.date}>
                      {formatDate(entry.startDate)}
                      {entry.endDate && ` — ${formatDate(entry.endDate)}`}
                    </div>
                  )}
                </div>
              ))}
            </section>
          );
        }

        if (section.title === 'Training' || section.title === 'Certifications') {
          return (
            <section key={idx}>
              <h2 style={styles.sectionTitle}>{section.title}</h2>
              {training.map((entry) => (
                <div key={entry.id} style={{ marginBottom: '16px' }}>
                  <div style={styles.jobTitle}>{entry.courseName}</div>
                  <div style={{ fontSize: '14px', color: '#666666' }}>{entry.provider}</div>
                </div>
              ))}
            </section>
          );
        }

        const bullets = sectionBullets.get(section.title) ?? [];
        if (bullets.length === 0) return null;

        return (
          <section key={idx}>
            <h2 style={styles.sectionTitle}>{section.title}</h2>
            <ul style={{ paddingLeft: '20px', margin: 0 }}>
              {bullets.map((bullet) => (
                <li key={bullet.id} style={styles.bullet}>
                  {bullet.text}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
};

export default MinimalHtml;
