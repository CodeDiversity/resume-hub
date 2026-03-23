import React, { useState, useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  CircularProgress,
  Alert,
  Chip,
  Stack,
  IconButton,
  Divider,
} from '@mui/material';
import {
  Close as CloseIcon,
  AutoFixHigh as AiIcon,
} from '@mui/icons-material';
import { extractKeywords, generateDraft, type ExtractKeywordsResponse, type GenerateDraftResponse } from '../coverLetterAi';
import type { CoverLetterContent } from '../types/coverLetter';

export interface AiCoverLetterAssistDialogProps {
  open: boolean;
  onClose: () => void;
  templateBlocks: CoverLetterContent;
  jobDescription: string;
  jobTitle: string;
  company: string;
  resumeBullets?: string[];
  onAcceptDraft: (content: CoverLetterContent) => void;
}

export const AiCoverLetterAssistDialog: React.FC<AiCoverLetterAssistDialogProps> = ({
  open,
  onClose,
  templateBlocks,
  jobDescription,
  jobTitle,
  company,
  resumeBullets,
  onAcceptDraft,
}) => {
  const [keywordsLoading, setKeywordsLoading] = useState(false);
  const [draftLoading, setDraftLoading] = useState(false);
  const [keywordsResult, setKeywordsResult] = useState<ExtractKeywordsResponse | null>(null);
  const [draftResult, setDraftResult] = useState<GenerateDraftResponse | null>(null);
  const [keywordsError, setKeywordsError] = useState<string | null>(null);
  const [draftError, setDraftError] = useState<string | null>(null);

  const handleClose = useCallback(() => {
    setKeywordsResult(null);
    setDraftResult(null);
    setKeywordsError(null);
    setDraftError(null);
    onClose();
  }, [onClose]);

  const handleGetSuggestions = useCallback(async () => {
    if (!jobDescription.trim()) {
      setKeywordsError('Enter a job description to get keyword suggestions.');
      return;
    }

    setKeywordsLoading(true);
    setKeywordsError(null);

    try {
      const result = await extractKeywords(jobDescription);
      setKeywordsResult(result);
    } catch (err) {
      setKeywordsError(err instanceof Error ? err.message : "Couldn't generate suggestions. Check your connection and try again.");
    } finally {
      setKeywordsLoading(false);
    }
  }, [jobDescription]);

  const handleGenerateDraft = useCallback(async () => {
    setDraftLoading(true);
    setDraftError(null);

    try {
      const result = await generateDraft({
        templateBlocks,
        jobDescription,
        jobTitle,
        company,
        resumeBullets,
      });
      setDraftResult(result);
    } catch (err) {
      setDraftError(err instanceof Error ? err.message : "Couldn't generate suggestions. Check your connection and try again.");
    } finally {
      setDraftLoading(false);
    }
  }, [templateBlocks, jobDescription, jobTitle, company, resumeBullets]);

  const handleAcceptDraft = useCallback(() => {
    if (draftResult) {
      onAcceptDraft(draftResult.content);
      handleClose();
    }
  }, [draftResult, onAcceptDraft, handleClose]);

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth aria-labelledby="ai-cover-letter-dialog-title">
      <DialogTitle
        id="ai-cover-letter-dialog-title"
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 1,
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <AiIcon color="primary" />
          <Typography variant="h6" component="span">
            AI Cover Letter Assist
          </Typography>
        </Stack>
        <IconButton onClick={handleClose} size="small" aria-label="Close">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {/* Help me start section */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle1" fontWeight={600} gutterBottom>
            Help me start
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            What to emphasize
          </Typography>

          {!keywordsResult && !keywordsLoading && !keywordsError && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Enter a job description to extract keywords and suggested phrases.
            </Typography>
          )}

          {keywordsLoading && (
            <Box sx={{ textAlign: 'center', py: 2 }}>
              <CircularProgress size={24} sx={{ mb: 1 }} />
              <Typography variant="body2" color="text.secondary">
                Extracting keywords...
              </Typography>
            </Box>
          )}

          {keywordsError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {keywordsError}
              <Box sx={{ mt: 1 }}>
                <Button size="small" variant="outlined" onClick={handleGetSuggestions}>
                  Retry
                </Button>
              </Box>
            </Alert>
          )}

          {keywordsResult && (
            <Box>
              {keywordsResult.keywords.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 0.5 }}>
                    Keywords
                  </Typography>
                  <Stack direction="row" flexWrap="wrap" gap={0.5}>
                    {keywordsResult.keywords.map((keyword) => (
                      <Chip key={keyword} label={keyword} size="small" variant="outlined" />
                    ))}
                  </Stack>
                </Box>
              )}
              {keywordsResult.suggestions.length > 0 && (
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 0.5 }}>
                    Suggested phrases
                  </Typography>
                  <Stack direction="row" flexWrap="wrap" gap={0.5}>
                    {keywordsResult.suggestions.map((suggestion) => (
                      <Chip key={suggestion} label={suggestion} size="small" variant="outlined" />
                    ))}
                  </Stack>
                </Box>
              )}
              <Button size="small" variant="outlined" onClick={handleGetSuggestions} sx={{ mt: 2 }}>
                Regenerate
              </Button>
            </Box>
          )}

          {!keywordsResult && !keywordsLoading && (
            <Button variant="contained" startIcon={<AiIcon />} onClick={handleGetSuggestions}>
              Get suggestions
            </Button>
          )}
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Write a draft section */}
        <Box>
          <Typography variant="subtitle1" fontWeight={600} gutterBottom>
            Write a draft
          </Typography>

          {!draftResult && !draftLoading && !draftError && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Generate a draft cover letter based on your template and job details.
            </Typography>
          )}

          {draftLoading && (
            <Box sx={{ textAlign: 'center', py: 2 }}>
              <CircularProgress size={24} sx={{ mb: 1 }} />
              <Typography variant="body2" color="text.secondary">
                Generating your draft...
              </Typography>
            </Box>
          )}

          {draftError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {draftError}
              <Box sx={{ mt: 1 }}>
                <Button size="small" variant="outlined" onClick={handleGenerateDraft}>
                  Retry
                </Button>
              </Box>
            </Alert>
          )}

          {draftResult && (
            <Box>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="subtitle2">Draft generated</Typography>
                <Chip
                  label={`Confidence: ${draftResult.confidence}`}
                  size="small"
                  color={draftResult.confidence === 'high' ? 'success' : draftResult.confidence === 'medium' ? 'warning' : 'default'}
                />
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Review the filled blocks in the editor after closing this dialog.
              </Typography>
              <Button size="small" variant="outlined" onClick={handleGenerateDraft}>
                Regenerate
              </Button>
            </Box>
          )}

          {!draftResult && !draftLoading && (
            <Button variant="contained" startIcon={<AiIcon />} onClick={handleGenerateDraft}>
              Generate draft
            </Button>
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} color="inherit">
          Close
        </Button>
        {draftResult && (
          <Button variant="contained" onClick={handleAcceptDraft}>
            Accept Draft
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};
