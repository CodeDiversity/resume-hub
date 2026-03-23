import { Alert, Box, Button, Tooltip, Typography } from '@mui/material';
import type { CoverLetterContent } from '@/features/coverLetters/types/coverLetter';
import type { PersonalizationValues } from '@/features/coverLetters/types/personalization';
import { detectUnfilledPlaceholders } from '@/features/coverLetters/utils/detectUnfilledPlaceholders';
import { substitutePlaceholders } from '@/features/coverLetters/utils/substitutePlaceholders';

interface CoverLetterPreviewContentProps {
  content: CoverLetterContent;
  personalizationValues: PersonalizationValues;
  templateName?: string;
  fontFamily?: string;
  allowDownload?: boolean;
  onDownload?: (personalizedContent: CoverLetterContent) => void;
}

const PLACEHOLDER_PATTERN = /(\{\{(?:company|jobTitle|hiringManager)\}\})/g;

function renderHighlightedText(text: string) {
  const parts = text.split(PLACEHOLDER_PATTERN);

  return parts.map((part, index) => {
    if (part === '{{company}}' || part === '{{jobTitle}}' || part === '{{hiringManager}}') {
      return (
        <Box
          key={`${part}-${index}`}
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

    return <span key={`${part}-${index}`}>{part}</span>;
  });
}

export function CoverLetterPreviewContent({
  content,
  personalizationValues,
  templateName,
  fontFamily = 'Roboto',
  allowDownload = false,
  onDownload,
}: CoverLetterPreviewContentProps) {
  const personalizedContent = substitutePlaceholders(content, personalizationValues);
  const unfilled = detectUnfilledPlaceholders(personalizedContent);
  const canDownload = allowDownload && typeof onDownload === 'function';

  return (
    <Box aria-label={templateName ? `Cover letter preview for ${templateName}` : 'Cover letter preview'}>
      {unfilled.length > 0 && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Missing personalization: {unfilled.join(', ')}
        </Alert>
      )}

      <Box sx={{ whiteSpace: 'pre-wrap' }}>
        <Typography variant="body1" sx={{ mb: 2, fontFamily }}>
          {renderHighlightedText(personalizedContent.salutation)}
        </Typography>

        <Typography variant="body1" sx={{ mb: 2, fontFamily }}>
          {renderHighlightedText(personalizedContent.opening)}
        </Typography>

        {personalizedContent.body.map((paragraph, index) => (
          <Typography key={`${paragraph}-${index}`} variant="body1" sx={{ mb: 2, fontFamily }}>
            {renderHighlightedText(paragraph)}
          </Typography>
        ))}

        <Typography variant="body1" sx={{ mb: 2, fontFamily }}>
          {renderHighlightedText(personalizedContent.closing)}
        </Typography>

        <Typography variant="body1" sx={{ fontFamily }}>{renderHighlightedText(personalizedContent.signature)}</Typography>
      </Box>

      {canDownload && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
          <Tooltip title={unfilled.length > 0 ? 'Fill in all placeholders before downloading' : ''}>
            <span>
              <Button
                variant="contained"
                disabled={unfilled.length > 0}
                onClick={() => onDownload(personalizedContent)}
              >
                Download PDF
              </Button>
            </span>
          </Tooltip>
        </Box>
      )}
    </Box>
  );
}
