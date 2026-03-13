import { View, Text } from '@react-pdf/renderer';
import { formatDate } from '@/utils/dateFormatter';
import PDFSection from '@/features/resumes/components/resume-pdf/shared/PDFSection';
import type { PDFSectionVariant } from '@/features/resumes/components/resume-pdf/shared/PDFSection';
import type { Education } from '@/services/education';
import type { TwFunction } from '@/features/resumes/components/resume-pdf/utils/tailwind';

interface EducationSectionProps {
  tw: TwFunction;
  themeColor?: string;
  education: Education[];
  sectionVariant?: PDFSectionVariant;
}

export default function EducationSection({ tw, themeColor, education, sectionVariant }: EducationSectionProps) {
  if (education.length === 0) return null;

  return (
    <PDFSection tw={tw} themeColor={themeColor} title="Education" variant={sectionVariant}>
      {education.map((edu) => (
        <View key={edu.id} style={tw('mb-3')}>
          <View style={tw('flex-row justify-between mb-1')}>
            <Text style={tw('text-sm font-bold')}>{edu.institution}</Text>
            <Text style={tw('text-xs italic text-gray-700')}>
              {formatDate(edu.startDate)} - {edu.endDate ? formatDate(edu.endDate) : 'Present'}
            </Text>
          </View>
          <Text style={tw('text-xs text-gray-800')}>
            {edu.degree} in {edu.fieldOfStudy}
            {edu.gpa && ` | GPA: ${edu.gpa}`}
            {edu.honors && ` | ${edu.honors}`}
          </Text>
        </View>
      ))}
    </PDFSection>
  );
}
