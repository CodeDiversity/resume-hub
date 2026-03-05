import { View, Text } from '@react-pdf/renderer';
import { pdfStyles } from '@/features/resumes/components/resume-pdf/PDFTheme';
import { formatDate } from '@/utils/dateFormatter';
import { RESUME_STYLES } from '@/features/resumes/utils/resumeStyles';
import type { Project } from '@/services/projects';

interface ProjectsSectionProps {
  projects: Project[];
}

export default function ProjectsSection({ projects }: ProjectsSectionProps) {
  if (projects.length === 0) return null;

  return (
    <View style={pdfStyles.section}>
      <Text style={pdfStyles.sectionTitle}>Projects</Text>
      {projects.map((project) => (
        <View key={project.id} style={pdfStyles.projectItem}>
          <View style={pdfStyles.projectHeader}>
            <Text style={pdfStyles.projectName}>{project.name}</Text>
            <Text style={pdfStyles.projectDate}>
              {formatDate(project.startDate)} - {project.endDate ? formatDate(project.endDate) : 'Present'}
            </Text>
          </View>
          {project.description && (
            <Text style={pdfStyles.projectDescription}>{project.description}</Text>
          )}
          {project.highlights && project.highlights.length > 0 && (
            <>
              {project.highlights.map((highlight, hIndex) => (
                <View key={hIndex} style={pdfStyles.projectHighlight}>
                  <Text style={pdfStyles.projectHighlightDot}>{RESUME_STYLES.BULLET_SYMBOL}</Text>
                  <Text style={pdfStyles.projectHighlightText}>{highlight}</Text>
                </View>
              ))}
            </>
          )}
        </View>
      ))}
    </View>
  );
}
