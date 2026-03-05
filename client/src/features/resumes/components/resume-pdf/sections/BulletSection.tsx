import { View, Text } from '@react-pdf/renderer';
import { pdfStyles } from '@/features/resumes/components/resume-pdf/PDFTheme';
import { RESUME_STYLES } from '@/features/resumes/utils/resumeStyles';
import type { Bullet } from '@/services/bullets';

interface BulletSectionProps {
  title: string;
  bullets: Bullet[];
}

export default function BulletSection({ title, bullets }: BulletSectionProps) {
  if (bullets.length === 0) return null;

  return (
    <View style={pdfStyles.section}>
      <Text style={pdfStyles.sectionTitle}>{title}</Text>
      {bullets.map((bullet) => (
        <View key={bullet.id} style={pdfStyles.bullet}>
          <Text style={pdfStyles.bulletDot}>{RESUME_STYLES.BULLET_SYMBOL}</Text>
          <Text style={pdfStyles.bulletText}>{bullet.text}</Text>
        </View>
      ))}
    </View>
  );
}
