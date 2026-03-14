import React, { useState, useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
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
  Edit as EditIcon,
  Check as CheckIcon,
  Replay as RevertIcon,
} from '@mui/icons-material';
import { rewriteBullet, type BulletRewriteResponse } from '@/services/resumeAi';

export interface AiRewriteDialogProps {
  open: boolean;
  bulletId: string;
  originalText: string;
  jobId?: string;
  jobContext?: string;
  onClose: () => void;
  onAccept: (rewrittenText: string) => Promise<void>;
  onRevert: () => void;
}

/**
 * AI Rewrite Dialog - Compare/Edit/Accept/Revert UI
 *
 * Allows users to:
 * - Request AI rewrite for a single bullet
 * - Compare original vs rewritten text
 * - Edit the rewrite before accepting
 * - Accept or revert the rewrite
 * - Handle loading, error, and missing-evidence states
 */
export const AiRewriteDialog: React.FC<AiRewriteDialogProps> = ({
  open,
  bulletId,
  originalText,
  jobId,
  jobContext,
  onClose,
  onAccept,
  onRevert,
}) => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<BulletRewriteResponse | null>(null);
  const [editedText, setEditedText] = useState<string>('');
  const [isEditing, setIsEditing] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [hasDraft, setHasDraft] = useState(false);

  const handleRewrite = useCallback(async () => {
    setLoading(true);
    setError(null);
    setResponse(null);
    setIsEditing(false);

    try {
      const result = await rewriteBullet({
        bulletId,
        originalText,
        jobId,
        jobContext,
      });

      setResponse(result);

      if (result.variant === 'rewrite') {
        setEditedText(result.rewrittenText);
        setHasDraft(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to rewrite bullet');
    } finally {
      setLoading(false);
    }
  }, [bulletId, originalText, jobId, jobContext]);

  const handleClose = useCallback(() => {
    setLoading(false);
    setSaving(false);
    setError(null);
    setResponse(null);
    setEditedText('');
    setIsEditing(false);
    setHasDraft(false);
    setShowConfirm(false);
    onClose();
  }, [onClose]);

  const handleAccept = useCallback(() => {
    if (!response || response.variant !== 'rewrite' || !editedText) return;

    // Show confirmation dialog instead of immediately saving
    setShowConfirm(true);
  }, [response, editedText]);

  const handleConfirmSave = useCallback(async () => {
    if (!response || response.variant !== 'rewrite' || !editedText) return;

    setSaving(true);
    setError(null);
    try {
      await onAccept(editedText);
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to accept rewrite');
      setSaving(false);
    }
  }, [response, editedText, onAccept, handleClose]);

  const handleCancelConfirm = useCallback(() => {
    // Keep the draft text, just close confirmation dialog
    setShowConfirm(false);
  }, []);

  const handleRevert = useCallback(() => {
    onRevert();
    handleClose();
  }, [onRevert, handleClose]);

  const handleEditToggle = useCallback(() => {
    setIsEditing((prev) => !prev);
    if (!isEditing) {
      // Start editing - mark as draft
      setHasDraft(true);
    } else {
      // Cancel editing - restore original rewrite
      if (response && response.variant === 'rewrite') {
        setEditedText(response.rewrittenText);
      }
    }
  }, [isEditing, response]);

  const needsMoreDetail = response && response.variant === 'needs_more_detail';

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="ai-rewrite-dialog-title"
    >
      <DialogTitle
        id="ai-rewrite-dialog-title"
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
            AI Rewrite
          </Typography>
        </Stack>
        <IconButton onClick={handleClose} size="small" aria-label="Close" disabled={saving}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {!response && !loading && !error && (
          <Box sx={{ textAlign: 'center', py: 3 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Improve this bullet with AI assistance while keeping full control over your content.
            </Typography>
            <Button
              variant="contained"
              startIcon={<AiIcon />}
              onClick={handleRewrite}
            >
              Generate Rewrite
            </Button>
          </Box>
        )}

        {(loading || saving) && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <CircularProgress size={40} sx={{ mb: 2 }} />
            <Typography variant="body2" color="text.secondary">
              {saving ? 'Saving globally...' : 'Generating rewrite...'}
            </Typography>
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {response && response.variant === 'needs_more_detail' && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              {response.message}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Missing details: {response.missingDetails.join(', ')}
            </Typography>
          </Alert>
        )}

        {needsMoreDetail && (
          <Box sx={{ textAlign: 'center', py: 2 }}>
            <Button
              variant="outlined"
              onClick={handleRewrite}
            >
              Try Again with More Detail
            </Button>
          </Box>
        )}

        {response && response.variant === 'rewrite' && !saving && (
          <Box>
            <Typography
              variant="subtitle2"
              color="text.secondary"
              sx={{ mb: 1, fontWeight: 600 }}
            >
              Original
            </Typography>
            <Box
              sx={{
                p: 1.5,
                mb: 2,
                bgcolor: 'grey.50',
                borderRadius: 1,
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography variant="body2">{originalText}</Typography>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ mb: 1 }}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography
                  variant="subtitle2"
                  color="primary.main"
                  sx={{ fontWeight: 600 }}
                >
                  AI Rewrite
                </Typography>
                {hasDraft && (
                  <Chip
                    label="Draft"
                    size="small"
                    color="info"
                    variant="outlined"
                  />
                )}
              </Stack>
              <Stack direction="row" spacing={0.5}>
                <Chip
                  label={`Confidence: ${response.confidence}`}
                  size="small"
                  color={
                    response.confidence === 'high'
                      ? 'success'
                      : response.confidence === 'medium'
                        ? 'warning'
                        : 'default'
                  }
                />
                <IconButton
                  size="small"
                  onClick={handleEditToggle}
                  aria-label={isEditing ? 'Cancel edit' : 'Edit rewrite'}
                >
                  {isEditing ? <CloseIcon fontSize="small" /> : <EditIcon fontSize="small" />}
                </IconButton>
              </Stack>
            </Stack>

            {isEditing ? (
              <TextField
                fullWidth
                multiline
                minRows={2}
                maxRows={6}
                value={editedText}
                onChange={(e) => setEditedText(e.target.value)}
                placeholder="Edit the rewrite..."
                sx={{ mb: 2 }}
              />
            ) : (
              <Box
                sx={{
                  p: 1.5,
                  mb: 2,
                  bgcolor: 'primary.50',
                  borderRadius: 1,
                  border: '1px solid',
                  borderColor: 'primary.main',
                }}
              >
                <Typography variant="body2">{editedText}</Typography>
              </Box>
            )}

            {response.improvements.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                  sx={{ mb: 0.5, fontWeight: 600 }}
                >
                  Improvements
                </Typography>
                <Stack direction="row" flexWrap="wrap" gap={0.5}>
                  {response.improvements.map((improvement, index) => (
                    <Chip
                      key={index}
                      label={improvement}
                      size="small"
                      variant="outlined"
                    />
                  ))}
                </Stack>
              </Box>
            )}

            <Alert severity="info" sx={{ mt: 2 }}>
              <Typography variant="body2">
                This will update the canonical bullet text for all resumes using this bullet.
              </Typography>
            </Alert>
          </Box>
        )}
      </DialogContent>

      {/* Confirmation Dialog */}
      <Dialog
        open={showConfirm}
        onClose={handleCancelConfirm}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Confirm Global Save
        </DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            <Typography variant="body2">
              This will update the canonical bullet text. All resumes using this bullet will see the change.
            </Typography>
          </Alert>

          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, fontWeight: 600 }}>
            Final bullet text:
          </Typography>
          <Box
            sx={{
              p: 2,
              bgcolor: 'grey.50',
              borderRadius: 1,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Typography variant="body2">{editedText}</Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleCancelConfirm} color="inherit" disabled={saving}>
            Cancel
          </Button>
          <Box sx={{ flex: 1 }} />
          <Button
            onClick={handleConfirmSave}
            variant="contained"
            color="primary"
            disabled={saving}
            startIcon={<CheckIcon />}
          >
            {saving ? 'Saving...' : 'Save Globally'}
          </Button>
        </DialogActions>
      </Dialog>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button
          onClick={handleClose}
          color="inherit"
          disabled={saving}
        >
          Cancel
        </Button>
        <Box sx={{ flex: 1 }} />
        {response && response.variant === 'rewrite' && !saving && (
          <Stack direction="row" spacing={1}>
            <Button
              onClick={handleRevert}
              color="inherit"
              startIcon={<RevertIcon />}
            >
              Revert
            </Button>
            <Button
              onClick={handleAccept}
              variant="contained"
              color="primary"
              startIcon={<CheckIcon />}
            >
              Accept
            </Button>
          </Stack>
        )}
      </DialogActions>
    </Dialog>
  );
};
