import { View, Text } from '@react-pdf/renderer';
import { formatDate } from '@/utils/dateFormatter';
import PDFSection from '@/features/resumes/components/resume-pdf/shared/PDFSection';
import type { PDFSectionVariant } from '@/features/resumes/components/resume-pdf/shared/PDFSection';
import PDFBulletList from '@/features/resumes/components/resume-pdf/shared/PDFBulletList';
import type { Project } from '@/services/projects';
import type { TwFunction } from '@/features/resumes/components/resume-pdf/utils/tailwind';

interface ProjectsSectionProps {
  tw: TwFunction;
  themeColor?: string;
  projects: Project[];
  bulletColor?: string;
  sectionVariant?: PDFSectionVariant;
}

export default function ProjectsSection({
  tw,
  themeColor,
  projects,
  bulletColor,
  sectionVariant,
}: ProjectsSectionProps) {
  if (projects.length === 0) return null;

  // Use bulletColor if provided, otherwise fall back to themeColor
  const effectiveBulletColor = bulletColor ?? themeColor;

  return (
    <PDFSection tw={tw} themeColor={themeColor} title="Projects" variant={sectionVariant}>
      {projects.map((project) => (
        <View key={project.id} style={tw('mb-4')}>
          <View style={tw('flex-row justify-between mb-1')}>
            <Text style={tw('text-sm font-bold')}>{project.name}</Text>
            <Text style={tw('text-xs italic text-gray-700')}>
              {formatDate(project.startDate)} - {project.endDate ? formatDate(project.endDate) : 'Present'}
            </Text>
          </View>
          {project.description && (
            <Text style={tw('text-xs mb-1 text-gray-800')}>{project.description}</Text>
          )}
          {project.highlights && project.highlights.length > 0 && (
            <PDFBulletList
              tw={tw}
              themeColor={effectiveBulletColor}
              items={project.highlights}
            />
          )}
        </View>
      ))}
    </PDFSection>
  );
}
