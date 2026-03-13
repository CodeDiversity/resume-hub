import PDFSection from '@/features/resumes/components/resume-pdf/shared/PDFSection';
import type { PDFSectionVariant } from '@/features/resumes/components/resume-pdf/shared/PDFSection';
import PDFBulletList from '@/features/resumes/components/resume-pdf/shared/PDFBulletList';
import type { Bullet } from '@/services/bullets';
import type { TwFunction } from '@/features/resumes/components/resume-pdf/utils/tailwind';

interface BulletSectionProps {
  tw: TwFunction;
  themeColor?: string;
  title: string;
  bullets: Bullet[];
  sectionVariant?: PDFSectionVariant;
}

export default function BulletSection({ tw, themeColor, title, bullets, sectionVariant }: BulletSectionProps) {
  if (bullets.length === 0) return null;

  return (
    <PDFSection tw={tw} themeColor={themeColor} title={title} variant={sectionVariant}>
      <PDFBulletList 
        tw={tw} 
        themeColor={themeColor} 
        items={bullets.map(b => b.text)} 
      />
    </PDFSection>
  );
}
