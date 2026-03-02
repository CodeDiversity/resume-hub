import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';
import type { Bullet } from '../../../services/bullets';
import type { Job } from '../../../services/jobs';
import type { Project } from '../../../services/projects';
import type { Skill } from '../../../services/skills';
import type { Education } from '../../../services/education';
import type { Training } from '../../../services/training';
import type { WorkHistory } from '../../../services/workHistory';
import { formatDate } from '../../../utils/dateFormatter';

// Register fonts
Font.register({
  family: 'Helvetica',
  fonts: [
    { src: 'https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Mu4mxP.ttf', fontWeight: 'normal' },
    { src: 'https://fonts.gstatic.com/s/roboto/v30/KFOlCnqEu92Fr1MmWUlfBBc9.ttf', fontWeight: 'bold' },
  ],
});

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    fontSize: 11,
    lineHeight: 1.5,
  },
  header: {
    marginBottom: 20,
    textAlign: 'center',
  },
  name: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  contact: {
    fontSize: 10,
    color: '#666',
  },
  target: {
    fontSize: 10,
    color: '#888',
    marginTop: 4,
  },
  section: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    paddingBottom: 4,
    marginBottom: 8,
  },
  bullet: {
    flexDirection: 'row',
    marginBottom: 4,
    paddingLeft: 10,
  },
  bulletDot: {
    width: 10,
  },
  bulletText: {
    flex: 1,
    textAlign: 'justify',
  },
  // Project styles
  projectItem: {
    marginBottom: 10,
  },
  projectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  projectName: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  projectDate: {
    fontSize: 10,
    color: '#666',
  },
  projectDescription: {
    fontSize: 10,
    color: '#444',
    marginBottom: 4,
  },
  projectHighlight: {
    flexDirection: 'row',
    marginBottom: 2,
    paddingLeft: 8,
  },
  projectHighlightDot: {
    width: 8,
    fontSize: 10,
  },
  projectHighlightText: {
    flex: 1,
    fontSize: 10,
    textAlign: 'justify',
  },
  // Skill styles
  skillCategory: {
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 4,
    marginTop: 8,
  },
  skillList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  skillItem: {
    fontSize: 10,
    marginRight: 8,
    marginBottom: 4,
    color: '#444',
  },
  skillSeparator: {
    marginRight: 8,
  },
  // Education styles
  educationItem: {
    marginBottom: 8,
  },
  educationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  educationSchool: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  educationDate: {
    fontSize: 10,
    color: '#666',
  },
  educationDegree: {
    fontSize: 10,
    color: '#444',
  },
  educationGpa: {
    fontSize: 10,
    color: '#666',
  },
  // Training styles
  trainingItem: {
    marginBottom: 8,
  },
  trainingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  trainingCourse: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  trainingDate: {
    fontSize: 10,
    color: '#666',
  },
  trainingProvider: {
    fontSize: 10,
    color: '#444',
  },
  trainingCredential: {
    fontSize: 10,
    color: '#666',
  },
  // Work History styles
  workHistoryItem: {
    marginBottom: 10,
  },
  workHistoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  workHistoryTitle: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  workHistoryDate: {
    fontSize: 10,
    color: '#666',
  },
  workHistoryLocation: {
    fontSize: 10,
    color: '#444',
    marginBottom: 4,
  },
});

interface ResumePDFProps {
  name: string;
  job?: Job;
  bullets: Bullet[];
  sections: Array<{ title: string; bulletIds: string[]; visible?: boolean }>;
  projects?: Project[];
  skills?: Skill[];
  education?: Education[];
  training?: Training[];
  workHistory?: WorkHistory[];
}

export default function ResumePDF({ name, job, bullets, sections, projects = [], skills = [], education = [], training = [], workHistory = [] }: ResumePDFProps) {
  const bulletMap = new Map(bullets.map((b) => [b.id, b]));

  // Helper function to group skills by category
  const groupSkillsByCategory = (skills: Skill[]) => {
    const grouped: Record<string, Skill[]> = {};
    skills.forEach((skill) => {
      if (!grouped[skill.category]) {
        grouped[skill.category] = [];
      }
      grouped[skill.category].push(skill);
    });
    return grouped;
  };

  // Filter visible sections
  const visibleSections = sections.filter((section) => section.visible !== false);

  // Check if Projects, Skills, Education sections exist in visible sections
  const hasProjectsSection = visibleSections.some((s) => s.title === 'Projects');
  const hasSkillsSection = visibleSections.some((s) => s.title === 'Skills');
  const hasEducationSection = visibleSections.some((s) => s.title === 'Education');
  const hasTrainingSection = visibleSections.some((s) => s.title === 'Training');
  const hasWorkHistorySection = visibleSections.some((s) => s.title === 'Work History');

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.name}>{name || 'Your Name'}</Text>
          <Text style={styles.contact}>
            your.email@example.com | (555) 123-4567 | City, State
          </Text>
          {job && (
            <Text style={styles.target}>
              Target: {job.title} at {job.company}
            </Text>
          )}
        </View>

        {/* Sections */}
        {visibleSections.map((section, index) => {
          const sectionBullets = section.bulletIds
            .map((id) => bulletMap.get(id))
            .filter(Boolean) as Bullet[];

          // Render Projects section
          if (section.title === 'Projects' && hasProjectsSection && projects.length > 0) {
            return (
              <View key={index} style={styles.section}>
                <Text style={styles.sectionTitle}>Projects</Text>
                {projects.map((project) => (
                  <View key={project.id} style={styles.projectItem}>
                    <View style={styles.projectHeader}>
                      <Text style={styles.projectName}>{project.name}</Text>
                      <Text style={styles.projectDate}>
                        {formatDate(project.startDate)} - {project.endDate ? formatDate(project.endDate) : 'Present'}
                      </Text>
                    </View>
                    {project.description && (
                      <Text style={styles.projectDescription}>{project.description}</Text>
                    )}
                    {project.highlights && project.highlights.length > 0 && (
                      <>
                        {project.highlights.map((highlight, hIndex) => (
                          <View key={hIndex} style={styles.projectHighlight}>
                            <Text style={styles.projectHighlightDot}>•</Text>
                            <Text style={styles.projectHighlightText}>{highlight}</Text>
                          </View>
                        ))}
                      </>
                    )}
                  </View>
                ))}
              </View>
            );
          }

          // Render Skills section
          if (section.title === 'Skills' && hasSkillsSection && skills.length > 0) {
            const groupedSkills = groupSkillsByCategory(skills);
            return (
              <View key={index} style={styles.section}>
                <Text style={styles.sectionTitle}>Skills</Text>
                {Object.entries(groupedSkills).map(([category, categorySkills]) => (
                  <View key={category} style={styles.skillCategory}>
                    <Text>{category}: </Text>
                    <View style={styles.skillList}>
                      {categorySkills.map((skill, skillIndex) => (
                        <Text key={skill.id} style={styles.skillItem}>
                          {skill.name}
                          {skillIndex < categorySkills.length - 1 ? ',' : ''}
                        </Text>
                      ))}
                    </View>
                  </View>
                ))}
              </View>
            );
          }

          // Render Education section
          if (section.title === 'Education' && hasEducationSection && education.length > 0) {
            return (
              <View key={index} style={styles.section}>
                <Text style={styles.sectionTitle}>Education</Text>
                {education.map((edu) => (
                  <View key={edu.id} style={styles.educationItem}>
                    <View style={styles.educationHeader}>
                      <Text style={styles.educationSchool}>{edu.institution}</Text>
                      <Text style={styles.educationDate}>
                        {formatDate(edu.startDate)} - {edu.endDate ? formatDate(edu.endDate) : 'Present'}
                      </Text>
                    </View>
                    <Text style={styles.educationDegree}>
                      {edu.degree} in {edu.fieldOfStudy}
                      {edu.gpa && ` | GPA: ${edu.gpa}`}
                      {edu.honors && ` | ${edu.honors}`}
                    </Text>
                  </View>
                ))}
              </View>
            );
          }

          // Render Training section
          if (section.title === 'Training' && hasTrainingSection && training.length > 0) {
            return (
              <View key={index} style={styles.section}>
                <Text style={styles.sectionTitle}>Training</Text>
                {training.map((t) => (
                  <View key={t.id} style={styles.trainingItem}>
                    <View style={styles.trainingHeader}>
                      <Text style={styles.trainingCourse}>{t.courseName}</Text>
                      <Text style={styles.trainingDate}>
                        {formatDate(t.startDate)} - {t.endDate ? formatDate(t.endDate) : 'Present'}
                      </Text>
                    </View>
                    <Text style={styles.trainingProvider}>
                      {t.provider}
                      {t.credential && ` | Credential: ${t.credential}`}
                    </Text>
                  </View>
                ))}
              </View>
            );
          }

          // Render Work History section
          if (section.title === 'Work History' && hasWorkHistorySection && workHistory.length > 0) {
            // Get selected bullet IDs for Work History section
            const whSection = sections.find(s => s.title === 'Work History');
            const selectedBulletIds = new Set(whSection?.bulletIds || []);

            return (
              <View key={index} style={styles.section}>
                <Text style={styles.sectionTitle}>Work History</Text>
                {workHistory.map((job) => {
                  // Filter bullets for this job that are selected in section
                  const jobBullets = job.bullets?.filter(b => selectedBulletIds.has(b.id)) || [];

                  return (
                    <View key={job.id} style={styles.workHistoryItem}>
                      <View style={styles.workHistoryHeader}>
                        <Text style={styles.workHistoryTitle}>
                          {job.title} at {job.company}
                        </Text>
                        <Text style={styles.workHistoryDate}>
                          {formatDate(job.startDate)} - {job.endDate ? formatDate(job.endDate) : 'Present'}
                        </Text>
                      </View>
                      {job.location && (
                        <Text style={styles.workHistoryLocation}>{job.location}</Text>
                      )}
                      {jobBullets.map((bullet) => (
                        <View key={bullet.id} style={styles.bullet}>
                          <Text style={styles.bulletDot}>-</Text>
                          <Text style={styles.bulletText}>{bullet.text}</Text>
                        </View>
                      ))}
                    </View>
                  );
                })}
              </View>
            );
          }

          // Render regular bullet sections
          if (sectionBullets.length === 0) return null;

          return (
            <View key={index} style={styles.section}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              {sectionBullets.map((bullet) => (
                <View key={bullet.id} style={styles.bullet}>
                  <Text style={styles.bulletDot}>•</Text>
                  <Text style={styles.bulletText}>{bullet.text}</Text>
                </View>
              ))}
            </View>
          );
        })}
      </Page>
    </Document>
  );
}
