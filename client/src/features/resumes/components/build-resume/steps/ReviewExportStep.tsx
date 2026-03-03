import { useState } from 'react';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';

import { useAppDispatch } from '../../../../../app/hooks';
import { showSnackbar } from '../../../../ui/uiSlice';

interface ReviewExportStepProps {
  selectedBulletCount: number;
  selectedJobCount: number;
  visibleSectionCount: number;
  onPreview: () => void;
  onSave: () => Promise<void>;
  onExport: () => Promise<void>;
}

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
};

export default function ReviewExportStep({
  selectedBulletCount,
  selectedJobCount,
  visibleSectionCount,
  onPreview,
  onSave,
  onExport,
}: ReviewExportStepProps) {
  const dispatch = useAppDispatch();
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const controlsBusy = saveStatus === 'saving' || exporting;
  const busyHintId = 'review-export-actions-busy-hint';
  const hasEvidence = selectedBulletCount > 0;

  const handleSave = async () => {
    setSaveStatus('saving');
    setSaveError(null);
    try {
      await onSave();
      setSaveStatus('saved');
      dispatch(showSnackbar({ message: 'Resume saved successfully', severity: 'success' }));
      return true;
    } catch (error) {
      setSaveStatus('error');
      setSaveError(getErrorMessage(error, 'Failed to save draft. Please retry.'));
      return false;
    }
  };

  const handleExport = async () => {
    const saved = await handleSave();
    if (!saved) {
      return;
    }
    setExporting(true);
    try {
      await onExport();
      dispatch(showSnackbar({ message: 'Resume exported successfully', severity: 'success' }));
    } catch (error) {
      setSaveError(getErrorMessage(error, 'Failed to export resume. Please retry.'));
    } finally {
      setExporting(false);
    }
  };

  return (
    <Box sx={(theme) => ({ color: theme.palette.semantic?.text?.strong ?? theme.palette.text.primary })}>
      <Typography variant="h5" component="h2" sx={{ fontWeight: 800, mb: 1 }}>
        Review & Export
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Confirm section visibility and selected evidence before exporting.
      </Typography>

      <Alert severity={hasEvidence ? 'info' : 'warning'} sx={{ mb: 2 }}>
        {hasEvidence
          ? 'Your selected evidence is ready for final review.'
          : 'No bullets are selected yet. Add evidence in earlier steps before exporting.'}
      </Alert>

      <Stack
        spacing={1}
        sx={(theme) => ({
          mb: 2,
          px: 1.5,
          py: 1.25,
          borderRadius: 1.5,
          border: '1px solid',
          borderColor: theme.palette.semantic?.action?.selected ?? theme.palette.divider,
          backgroundColor: theme.palette.semantic?.surface?.sunken ?? theme.palette.action.hover,
        })}
      >
        <Typography variant="body2">{selectedBulletCount} selected bullets</Typography>
        <Typography variant="body2">{selectedJobCount} selected work history jobs</Typography>
        <Typography variant="body2">{visibleSectionCount} visible sections</Typography>
      </Stack>

      {saveStatus === 'saved' && !saveError && (
        <Alert severity="success" sx={{ mb: 2 }}>
          Draft saved. You can continue editing or export now.
        </Alert>
      )}

      {saveError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {saveError}
        </Alert>
      )}

      <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
        <Button
          className="workflow-review-preview"
          type="button"
          variant="outlined"
          onClick={onPreview}
          disabled={controlsBusy}
          aria-describedby={controlsBusy ? busyHintId : undefined}
        >
          Preview Resume
        </Button>
        <Button
          className="workflow-review-save"
          type="button"
          variant="outlined"
          onClick={() => void handleSave()}
          disabled={controlsBusy}
          aria-describedby={controlsBusy ? busyHintId : undefined}
        >
          Save Draft
        </Button>
        <Button
          className="workflow-review-export"
          type="button"
          variant="contained"
          onClick={() => void handleExport()}
          disabled={controlsBusy}
          aria-describedby={controlsBusy ? busyHintId : undefined}
        >
          {exporting ? 'Exporting...' : 'Export Resume'}
        </Button>
        {saveStatus === 'error' && (
          <Button
            className="workflow-review-retry-save"
            type="button"
            variant="text"
            color="error"
            onClick={() => void handleSave()}
            disabled={exporting}
            aria-describedby={exporting ? busyHintId : undefined}
          >
            Retry Save
          </Button>
        )}
      </Stack>
      {controlsBusy && (
        <Typography id={busyHintId} variant="caption" color="text.secondary">
          Save or export is in progress. Actions will re-enable when processing finishes.
        </Typography>
      )}
    </Box>
  );
}
