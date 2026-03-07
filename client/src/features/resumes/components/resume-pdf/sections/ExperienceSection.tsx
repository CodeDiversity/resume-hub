import { View, Text } from '@react-pdf/renderer';
import { pdfStyles } from '@/features/resumes/components/resume-pdf/PDFTheme';
import { formatDate } from '@/utils/dateFormatter';
import { RESUME_STYLES } from '@/features/resumes/utils/resumeStyles';
import { WORK_HISTORY_TITLE, type WorkHistoryRenderItem } from '@/features/resumes/utils/resumeRenderModel';

interface ExperienceSectionProps {
  workHistory: WorkHistoryRenderItem[];
}

export default function ExperienceSection({ workHistory }: ExperienceSectionProps) {
  if (workHistory.length === 0) return null;

  return (
    <View style={pdfStyles.section}>
      <Text style={pdfStyles.sectionTitle}>{WORK_HISTORY_TITLE}</Text>
      {workHistory.map((job) => (
        <View key={job.id} style={pdfStyles.workHistoryItem}>
          <View style={pdfStyles.workHistoryHeader}>
            <Text style={pdfStyles.workHistoryTitle}>
              {job.company} - {job.title}
            </Text>
            <Text style={pdfStyles.workHistoryDate}>
              {formatDate(job.startDate)} - {job.endDate ? formatDate(job.endDate) : 'Present'}
            </Text>
          </View>
          {job.location && (
            <Text style={pdfStyles.workHistoryLocation}>{job.location}</Text>
          )}
          {(job.bullets ?? []).map((bullet) => (
            <View key={bullet.id} style={pdfStyles.bullet}>
              <Text style={pdfStyles.bulletDot}>{RESUME_STYLES.BULLET_SYMBOL}</Text>
              <Text style={pdfStyles.bulletText}>{bullet.text}</Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}
