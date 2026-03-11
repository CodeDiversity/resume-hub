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
import type { Bullet } from '@/services/bullets';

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
  job,
  visibleSections,
  sectionBullets,
  workHistory,
  skills = [],
  projects = [],
  education = [],
  training = [],
  themeColor = '#000000',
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
      textAlign: 'center' as const,
      padding: '48px 24px 32px',
      borderBottom: '1px solid #e5e5e5',
      marginBottom: '32px',
    },
    name: {
      fontSize: '36px',
      fontWeight: 400,
      letterSpacing: '1px',
      marginBottom: '12px',
    },
    contact: {
      fontSize: '14px',
      color: '#666666',
    },
    sectionTitle: {
      fontSize: '13px',
      fontWeight: 400,
      textTransform: 'uppercase' as const,
      letterSpacing: '2px',
      color: '#666666',
      marginBottom: '20px',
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
      marginBottom: '6px',
    },
    skillCategory: {
      fontWeight: 500,
      color: '#111111',
    },
  };

  return (
    <div style={styles.container} className="p-8">
      {/* Minimal Header - Centered */}
      <header style={styles.header}>
        <h1 style={styles.name}>{name}</h1>
        <div style={styles.contact}>
          {email && <span>{email}</span>}
          {email && (phone || address) && <span> &nbsp;·&nbsp; </span>}
          {phone && <span>{phone}</span>}
          {(email || phone) && address && <span> &nbsp;·&nbsp; </span>}
          {address && <span>{address}</span>}
        </div>
        {job?.title && (
          <div style={{ ...styles.contact, marginTop: '8px' }}>
            {job.title}
            {job.company && ` · ${job.company}`}
          </div>
        )}
      </header>

      {/* Sections */}
      {visibleSections.map((section, idx) => {
        // Work History Section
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
                      {item.bullets.map((bullet: Bullet) => (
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

        // Projects Section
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

        // Skills Section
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

        // Education Section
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

        // Training Section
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

        // Generic Bullet Section
        const bullets = sectionBullets.get(section.title) ?? [];
        if (bullets.length === 0) return null;

        return (
          <section key={idx}>
            <h2 style={styles.sectionTitle}>{section.title}</h2>
            <ul style={{ paddingLeft: '20px', margin: 0 }}>
              {bullets.map((bullet: Bullet) => (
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
