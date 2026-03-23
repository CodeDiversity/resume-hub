import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { downloadCoverLetterPDF } from '@/features/coverLetters/utils/downloadCoverLetterPDF';
import type { Application } from '@/services/applications';
import type { CoverLetterTemplate } from '@/features/coverLetters/types/coverLetter';
import { CoverLetterPreviewContent } from '@/features/coverLetters/components/CoverLetterPreviewContent';

interface CoverLetterPreviewModalProps {
  open: boolean;
  onClose: () => void;
  application: Application;
  coverLetterTemplate: CoverLetterTemplate;
}

/**
 * Renders a personalized cover letter preview with highlighted unfilled placeholders.
 *
 * - Substitutes {{company}}, {{jobTitle}}, {{hiringManager}} using application data
 * - Highlights unfilled {{company}} or {{jobTitle}} in red
 * - Shows validation error when any required placeholders are unfilled
 * - "Download PDF" button enabled when all placeholders are filled
 */
export function CoverLetterPreviewModal({
  open,
  onClose,
  application,
  coverLetterTemplate,
}: CoverLetterPreviewModalProps) {
  const personalizationValues = {
    company: application.job.company,
    jobTitle: application.job.title,
    hiringManager: application.hiringManager ?? '',
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Preview: {coverLetterTemplate.name}</DialogTitle>
      <DialogContent>
        <CoverLetterPreviewContent
          content={coverLetterTemplate.content}
          personalizationValues={personalizationValues}
          templateName={coverLetterTemplate.name}
          allowDownload
          onDownload={(personalizedContent) =>
            downloadCoverLetterPDF(application, coverLetterTemplate, personalizedContent)
          }
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
