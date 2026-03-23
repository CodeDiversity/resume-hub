import { Document, Page, Text, View } from '@react-pdf/renderer';
import type { CoverLetterContent } from '@/features/coverLetters/types/coverLetter';
import { pdfStyles } from '@/features/coverLetters/components/cover-letter-pdf/CoverLetterPDFTheme';

export interface CoverLetterPDFProps {
  name: string;
  content: CoverLetterContent;
  themeColor: string;
  fontFamily: string;
}

/**
 * Renders a cover letter as a PDF document using @react-pdf/renderer.
 * ATS-friendly: plain text structure, no tables, no decorative elements.
 */
export function CoverLetterPDF({ name, content, themeColor, fontFamily }: CoverLetterPDFProps) {
  const today = new Date();
  const formattedDate = today.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <Document title={`${name} - Cover Letter`} author={name}>
      <Page size="A4" style={{ ...pdfStyles.page, fontFamily }}>
        {/* Header with sender name */}
        <View style={pdfStyles.header}>
          <Text style={{ ...pdfStyles.senderName, color: themeColor }}>{name}</Text>
        </View>

        {/* Date */}
        <Text style={pdfStyles.date}>{formattedDate}</Text>

        {/* Salutation */}
        <Text style={pdfStyles.salutation}>{content.salutation}</Text>

        {/* Opening paragraph */}
        <Text style={pdfStyles.paragraph}>{content.opening}</Text>

        {/* Body paragraphs */}
        {content.body.map((paragraph, index) => (
          <Text key={index} style={pdfStyles.paragraph}>
            {paragraph}
          </Text>
        ))}

        {/* Closing paragraph */}
        <Text style={pdfStyles.closing}>{content.closing}</Text>

        {/* Signature */}
        <Text style={pdfStyles.signature}>{content.signature}</Text>
      </Page>
    </Document>
  );
}
