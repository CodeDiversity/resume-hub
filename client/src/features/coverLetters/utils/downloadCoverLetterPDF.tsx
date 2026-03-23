import { pdf } from '@react-pdf/renderer';
import { CoverLetterPDF } from '@/features/coverLetters/components/cover-letter-pdf/CoverLetterPDF';
import { getResume } from '@/services/resumes';
import { registerFonts } from '@/features/resumes/utils/fontLoader';
import type { Application } from '@/services/applications';
import type { CoverLetterTemplate, CoverLetterContent } from '@/features/coverLetters/types/coverLetter';

export async function downloadCoverLetterPDF(
  application: Application,
  coverLetterTemplate: CoverLetterTemplate,
  content: CoverLetterContent
): Promise<void> {
  try {
    // Ensure fonts are loaded
    registerFonts();

    // Default styling
    let themeColor = '#333333';
    let fontFamily = 'Roboto';

    // Fetch paired resume for styling if available
    let resume = null;
    if (application.resumeId) {
      try {
        resume = await getResume(application.resumeId);
        themeColor = resume.themeColor ?? themeColor;
        fontFamily = resume.fontFamily ?? fontFamily;
      } catch (err) {
        console.error('Failed to fetch resume for styling:', err);
      }
    }

    // Build sender info from resume header
    const senderName = resume?.headerDisplayName ?? "Applicant";
    const header = resume?.header;
    const contactParts = [
      header?.email,
      header?.phone,
      header?.location,
      header?.linkedInUrl,
      header?.websiteUrl,
    ].filter(Boolean);
    const contactInfo = contactParts.join(' • ');

    // Create the PDF document
    const doc = (
      <CoverLetterPDF
        name={senderName}
        contactInfo={contactInfo}
        recipientCompany={application.job.company}
        content={content}
        themeColor={themeColor}
        fontFamily={fontFamily}
      />
    );

    // Generate blob and trigger download
    const blob = await pdf(doc).toBlob();
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = `cover-letter-${application.job.company.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  } catch (err) {
    console.error('Failed to generate cover letter PDF:', err);
  }
}
