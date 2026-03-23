import { Document, Page, Text, View } from '@react-pdf/renderer';
import type { CoverLetterContent } from '@/features/coverLetters/types/coverLetter';
import { pdfStyles } from '@/features/coverLetters/components/cover-letter-pdf/CoverLetterPDFTheme';

export interface CoverLetterPDFProps {
  name: string;
  contactParts?: string[];
  date?: string;
  recipientCompany?: string;
  content: CoverLetterContent;
  themeColor: string;
  fontFamily: string;
}

/**
 * Renders a cover letter as a PDF document using @react-pdf/renderer.
 * Standard US business letter format: sender info top-left, then date, recipient, salutation.
 */
export function CoverLetterPDF({
  name,
  contactParts,
  date,
  recipientCompany,
  content,
  themeColor,
  fontFamily,
}: CoverLetterPDFProps) {
  const formattedDate = date || new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <Document title={`${name} - Cover Letter`} author={name}>
      <Page size="A4" style={{ ...pdfStyles.page, fontFamily }}>
        {/* Sender name (larger, left-aligned) */}
        <Text style={{ ...pdfStyles.senderName, color: themeColor }}>{name}</Text>

        {/* Contact info (left-aligned, each part on separate line) */}
        {contactParts && contactParts.length > 0 && (
          <View style={pdfStyles.contactPartsContainer}>
            {contactParts.map((part, index) => (
              <Text key={index} style={pdfStyles.contactPart}>
                {part}
              </Text>
            ))}
          </View>
        )}

        {/* Date */}
        <Text style={pdfStyles.date}>{formattedDate}</Text>

        {/* Recipient company */}
        {recipientCompany && (
          <Text style={pdfStyles.recipientCompany}>{recipientCompany}</Text>
        )}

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
