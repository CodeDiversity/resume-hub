import { Document, Page, Text, View } from '@react-pdf/renderer';
import { pdfStyles } from '@/features/resumes/components/resume-pdf/PDFTheme';
import type { Job } from '@/services/jobs';

interface PDFLayoutProps {
  name: string;
  job?: Job;
  children: React.ReactNode;
}

export default function PDFLayout({ name, job, children }: PDFLayoutProps) {
  return (
    <Document title={`${name} - Resume`} author={name}>
      <Page size="A4" style={pdfStyles.page}>
        {/* Header */}
        <View style={pdfStyles.header}>
          <Text style={pdfStyles.name}>{name || 'Your Name'}</Text>
          <Text style={pdfStyles.contact}>
            your.email@example.com | (555) 123-4567 | City, State
          </Text>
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
