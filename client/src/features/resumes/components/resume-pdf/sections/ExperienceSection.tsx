import { View, Text } from '@react-pdf/renderer';
import { formatDate } from '@/utils/dateFormatter';
import { WORK_HISTORY_TITLE, type WorkHistoryRenderItem } from '@/features/resumes/utils/resumeRenderModel';
import PDFSection from '@/features/resumes/components/resume-pdf/shared/PDFSection';
import type { PDFSectionVariant } from '@/features/resumes/components/resume-pdf/shared/PDFSection';
import PDFBulletList from '@/features/resumes/components/resume-pdf/shared/PDFBulletList';
import type { TwFunction } from '@/features/resumes/components/resume-pdf/utils/tailwind';

interface ExperienceSectionProps {
  tw: TwFunction;
  themeColor?: string;
  workHistory: WorkHistoryRenderItem[];
  bulletColor?: string;
  sectionVariant?: PDFSectionVariant;
}

export default function ExperienceSection({
  tw,
  themeColor,
  workHistory,
  bulletColor,
  sectionVariant,
}: ExperienceSectionProps) {
  if (workHistory.length === 0) return null;

  // Use bulletColor if provided, otherwise fall back to themeColor
  const effectiveBulletColor = bulletColor ?? themeColor;

  return (
    <PDFSection tw={tw} themeColor={themeColor} title={WORK_HISTORY_TITLE} variant={sectionVariant}>
      {workHistory.map((job) => (
        <View key={job.id} style={tw('mb-4')}>
          <View style={tw('flex-row flex-wrap items-baseline mb-1')}>
            <Text style={tw('text-sm font-bold flex-1 mr-2')}>
              {job.title}{job.company ? ` at ${job.company}` : ''}
            </Text>
            <Text style={tw('text-xs italic text-gray-700 shrink-0')}>
              {formatDate(job.startDate)} - {job.endDate ? formatDate(job.endDate) : 'Present'}
            </Text>
          </View>
          {job.location && (
            <Text style={tw('text-xs mb-1 text-gray-600 italic')}>{job.location}</Text>
          )}
          <PDFBulletList
            tw={tw}
            themeColor={effectiveBulletColor}
            items={(job.bullets ?? []).map(b => b.text)}
          />
        </View>
      ))}
    </PDFSection>
  );
}
