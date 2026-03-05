import { Document, Page, Text, View } from '@react-pdf/renderer';
import { pdfStyles } from '@/features/resumes/components/resume-pdf/PDFTheme';
import type { Job } from '@/services/jobs';

interface PDFLayoutProps {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  job?: Job;
  children: React.ReactNode;
}

export default function PDFLayout({ name, email, phone, address, job, children }: PDFLayoutProps) {
  const hasContactDetails = Boolean(email || phone || address);
  const contactLine = [email, phone, address].filter(Boolean).join(' | ');

  return (
    <Document title={`${name} - Resume`} author={name}>
      <Page size="A4" style={pdfStyles.page}>
        {/* Header */}
        <View style={pdfStyles.header}>
          <Text style={pdfStyles.name}>{name || 'Your Name'}</Text>
          {hasContactDetails && <Text style={pdfStyles.contact}>{contactLine}</Text>}
          {job && (
            <Text style={pdfStyles.target}>
              Target: {job.title} at {job.company}
            </Text>
          )}
        </View>

        {/* Content */}
        {children}
      </Page>
    </Document>
  );
}
