import { View, Text } from '@react-pdf/renderer';
import { pdfStyles } from '@/features/resumes/components/resume-pdf/PDFTheme';
import { formatDate } from '@/utils/dateFormatter';
import type { Training } from '@/services/training';

interface TrainingSectionProps {
  training: Training[];
}

export default function TrainingSection({ training }: TrainingSectionProps) {
  if (training.length === 0) return null;

  return (
    <View style={pdfStyles.section}>
      <Text style={pdfStyles.sectionTitle}>Training</Text>
      {training.map((t) => (
        <View key={t.id} style={pdfStyles.trainingItem}>
          <View style={pdfStyles.trainingHeader}>
            <Text style={pdfStyles.trainingCourse}>{t.courseName}</Text>
            <Text style={pdfStyles.trainingDate}>
              {formatDate(t.startDate)} - {t.endDate ? formatDate(t.endDate) : 'Present'}
            </Text>
          </View>
          <Text style={pdfStyles.trainingProvider}>
            {t.provider}
            {t.credential && ` | Credential: ${t.credential}`}
          </Text>
        </View>
      ))}
    </View>
  );
}
