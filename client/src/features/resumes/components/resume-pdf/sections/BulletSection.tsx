import PDFSection from '@/features/resumes/components/resume-pdf/shared/PDFSection';
import PDFBulletList from '@/features/resumes/components/resume-pdf/shared/PDFBulletList';
import type { Bullet } from '@/services/bullets';

interface BulletSectionProps {
  tw: any;
  themeColor?: string;
  title: string;
  bullets: Bullet[];
}

export default function BulletSection({ tw, themeColor, title, bullets }: BulletSectionProps) {
  if (bullets.length === 0) return null;

  return (
    <PDFSection tw={tw} themeColor={themeColor} title={title}>
      <PDFBulletList 
        tw={tw} 
        themeColor={themeColor} 
        items={bullets.map(b => b.text)} 
      />
    </PDFSection>
  );
}
