import { View, Text } from '@react-pdf/renderer';
import { formatDate } from '@/utils/dateFormatter';
import PDFSection from '@/features/resumes/components/resume-pdf/shared/PDFSection';
import type { PDFSectionVariant } from '@/features/resumes/components/resume-pdf/shared/PDFSection';
import type { Training } from '@/services/training';
import type { TwFunction } from '@/features/resumes/components/resume-pdf/utils/tailwind';

interface TrainingSectionProps {
  tw: TwFunction;
  themeColor?: string;
  training: Training[];
  bulletColor?: string;
  sectionVariant?: PDFSectionVariant;
}

export default function TrainingSection({ tw, themeColor, training, sectionVariant }: TrainingSectionProps) {
  if (training.length === 0) return null;

  return (
    <PDFSection tw={tw} themeColor={themeColor} title="Training" variant={sectionVariant}>
      {training.map((t) => (
        <View key={t.id} style={tw('mb-3')}>
          <View style={tw('flex-row justify-between mb-1')}>
            <Text style={tw('text-sm font-bold')}>{t.courseName}</Text>
            <Text style={tw('text-xs italic text-gray-700')}>
              {formatDate(t.startDate)} - {t.endDate ? formatDate(t.endDate) : 'Present'}
            </Text>
          </View>
          <Text style={tw('text-xs text-gray-800')}>
            {t.provider}
            {t.credential && ` | Credential: ${t.credential}`}
          </Text>
        </View>
      ))}
    </PDFSection>
  );
}
