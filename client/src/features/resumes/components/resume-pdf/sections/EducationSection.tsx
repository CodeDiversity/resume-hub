import { View, Text } from '@react-pdf/renderer';
import { pdfStyles } from '@/features/resumes/components/resume-pdf/PDFTheme';
import { formatDate } from '@/utils/dateFormatter';
import type { Education } from '@/services/education';

interface EducationSectionProps {
  education: Education[];
}

export default function EducationSection({ education }: EducationSectionProps) {
  if (education.length === 0) return null;

  return (
    <View style={pdfStyles.section}>
      <Text style={pdfStyles.sectionTitle}>Education</Text>
      {education.map((edu) => (
        <View key={edu.id} style={pdfStyles.educationItem}>
          <View style={pdfStyles.educationHeader}>
            <Text style={pdfStyles.educationSchool}>{edu.institution}</Text>
            <Text style={pdfStyles.educationDate}>
              {formatDate(edu.startDate)} - {edu.endDate ? formatDate(edu.endDate) : 'Present'}
            </Text>
          </View>
          <Text style={pdfStyles.educationDegree}>
            {edu.degree} in {edu.fieldOfStudy}
            {edu.gpa && ` | GPA: ${edu.gpa}`}
            {edu.honors && ` | ${edu.honors}`}
          </Text>
        </View>
      ))}
    </View>
  );
}
