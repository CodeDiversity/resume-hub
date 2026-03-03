import { useState } from 'react';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';

import { useAppDispatch } from '../../../../../app/hooks';
import { showSnackbar } from '../../../../ui/uiSlice';

interface ReviewExportStepProps {
  selectedBulletCount: number;
  selectedJobCount: number;
  visibleSectionCount: number;
  onSave: () => Promise<void>;
  onExport: () => Promise<void>;
}

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

const getErrorMessage = (error: unknown) => {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return 'Failed to save draft. Please retry.';
};

export default function ReviewExportStep({
  selectedBulletCount,
  selectedJobCount,
  visibleSectionCount,
  onSave,
  onExport,
}: ReviewExportStepProps) {
  const dispatch = useAppDispatch();
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);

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
      setSaveError(getErrorMessage(error));
      return false;
    }
  };

  const handleExport = async () => {
    const saved = await handleSave();
    if (!saved) {
      return;
    }
    await onExport();
  };

  return (
    <Box>
      <Typography variant="h5" component="h2" sx={{ fontWeight: 700, mb: 1 }}>
        Review & Export
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Confirm section visibility and selected evidence before exporting.
      </Typography>

      <Stack spacing={1} sx={{ mb: 2 }}>
        <Typography variant="body2">{selectedBulletCount} selected bullets</Typography>
        <Typography variant="body2">{selectedJobCount} selected work history jobs</Typography>
        <Typography variant="body2">{visibleSectionCount} visible sections</Typography>
      </Stack>

      {saveError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {saveError}
        </Alert>
      )}

      <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
        <Button
          type="button"
          variant="outlined"
          onClick={() => void handleSave()}
          disabled={saveStatus === 'saving'}
        >
          Save Draft
        </Button>
        <Button
          type="button"
          variant="contained"
          onClick={() => void handleExport()}
          disabled={saveStatus === 'saving'}
        >
          Export Resume
        </Button>
        {saveStatus === 'error' && (
          <Button
            type="button"
            variant="text"
            color="error"
            onClick={() => void handleSave()}
            disabled={saveStatus === 'saving'}
          >
            Retry Save
          </Button>
        )}
      </Stack>
    </Box>
  );
}
