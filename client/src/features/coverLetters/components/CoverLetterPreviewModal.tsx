import { Box, Typography, Alert, Button, Dialog, DialogTitle, DialogContent, DialogActions, Tooltip } from '@mui/material';
import { substitutePlaceholders } from '@/features/coverLetters/utils/substitutePlaceholders';
import { detectUnfilledPlaceholders } from '@/features/coverLetters/utils/detectUnfilledPlaceholders';
import { downloadCoverLetterPDF } from '@/features/coverLetters/utils/downloadCoverLetterPDF';
import type { Application } from '@/services/applications';
import type { CoverLetterTemplate } from '@/features/coverLetters/types/coverLetter';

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
  const values = {
    company: application.job.company,
    jobTitle: application.job.title,
    hiringManager: application.hiringManager ?? '',
  };

  const substitutedContent = substitutePlaceholders(coverLetterTemplate.content, values);
  const unfilled = detectUnfilledPlaceholders(substitutedContent);

  const renderHighlightedText = (text: string) => {
    // Split on placeholder patterns while preserving them for rendering
    const parts = text.split(/(\{\{(?:company|jobTitle|hiringManager)\}\})/g);

    return parts.map((part, index) => {
      if (part === '{{company}}' || part === '{{jobTitle}}' || part === '{{hiringManager}}') {
        return (
          <Box
            key={index}
            component="span"
            sx={{
              color: 'error.main',
              backgroundColor: 'error.light',
              px: 0.5,
              borderRadius: 0.5,
              fontWeight: 600,
            }}
          >
            {part}
          </Box>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Preview: {coverLetterTemplate.name}</DialogTitle>
      <DialogContent>
        {unfilled.length > 0 && (
          <Alert severity="error" sx={{ mb: 2 }}>
            Missing personalization: {unfilled.join(', ')}
          </Alert>
        )}

        <Box sx={{ whiteSpace: 'pre-wrap' }}>
          <Typography variant="body1" sx={{ mb: 2 }}>
            {renderHighlightedText(substitutedContent.salutation)}
          </Typography>

          <Typography variant="body1" sx={{ mb: 2 }}>
            {renderHighlightedText(substitutedContent.opening)}
          </Typography>

          {substitutedContent.body.map((paragraph, index) => (
            <Typography key={index} variant="body1" sx={{ mb: 2 }}>
              {renderHighlightedText(paragraph)}
            </Typography>
          ))}

          <Typography variant="body1" sx={{ mb: 2 }}>
            {renderHighlightedText(substitutedContent.closing)}
          </Typography>

          <Typography variant="body1">
            {renderHighlightedText(substitutedContent.signature)}
          </Typography>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        <Tooltip title={unfilled.length > 0 ? 'Fill in all placeholders before downloading' : ''}>
          <span>
            <Button
              variant="contained"
              disabled={unfilled.length > 0}
              onClick={() => downloadCoverLetterPDF(application, coverLetterTemplate, substitutedContent)}
            >
              Download PDF
            </Button>
          </span>
        </Tooltip>
      </DialogActions>
    </Dialog>
  );
}
