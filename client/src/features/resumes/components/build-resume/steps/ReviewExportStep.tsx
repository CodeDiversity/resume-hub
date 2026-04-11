import { useState, useEffect } from 'react';
import { Alert, AlertTitle, Box, Button, Stack, Typography, List, ListItem, ListItemIcon, ListItemText, Divider } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DescriptionIcon from '@mui/icons-material/Description';

import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { showSnackbar } from '@/features/ui/uiSlice';
import { clearQuickSetupSnapshot, restoreQuickSetupFromSnapshot, setStep } from '@/features/resumes/redux/builderSlice';
import type { ResumeBuilderStageId } from '@/features/resumes/components/build-resume/types';
import TemplateGallery from '@/features/resumes/components/build-resume/TemplateGallery';
import ResumeStyleControls from '@/features/resumes/components/build-resume/ResumeStyleControls';
import type { TemplateId, FontFamily } from '@/features/resumes/components/build-resume/types';

interface ReviewExportStepProps {
  selectedBulletCount: number;
  selectedJobCount: number;
  selectedSkillCount: number;
  selectedProjectCount: number;
  visibleSectionCount: number;
  // Styling props
  templateId: TemplateId;
  themeColor: string;
  fontFamily: FontFamily;
  savedStylingRef: React.MutableRefObject<{ templateId: string; themeColor: string; fontFamily: string }>;
  onTemplateChange: (templateId: TemplateId) => void;
  onThemeColorChange: (color: string) => void;
  onFontFamilyChange: (fontFamily: FontFamily) => void;
  onResetStyling: () => void;
  // Preview and export
  onPreview: () => void;
  onSave: () => Promise<void>;
  onExport: () => Promise<void>;
  // Cover letter export
  coverLetterEnabled?: boolean;
  onExportCoverLetter?: () => Promise<void>;
}

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error' | 'exported';

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
};

export default function ReviewExportStep({
  selectedBulletCount,
  selectedJobCount,
  selectedSkillCount,
  selectedProjectCount,
  visibleSectionCount,
  templateId,
  themeColor,
  fontFamily,
  savedStylingRef,
  onTemplateChange,
  onThemeColorChange,
  onFontFamilyChange,
  onResetStyling,
  onPreview,
  onSave,
  onExport,
  coverLetterEnabled = false,
  onExportCoverLetter,
}: ReviewExportStepProps) {
  const dispatch = useAppDispatch();
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportingCoverLetter, setExportingCoverLetter] = useState(false);
  const [lastAction, setLastAction] = useState<'save' | 'export' | null>(null);

  // D-09, D-10, D-13: Undo button countdown state
  const quickSetupSnapshot = useAppSelector(state => state.builder.quickSetupSnapshot);
  const undoExpiresAt = useAppSelector(state => state.builder.undoExpiresAt);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);

  useEffect(() => {
    if (!undoExpiresAt) {
      setRemainingSeconds(0);
      return;
    }

    const tick = () => {
      const remaining = Math.max(0, Math.ceil((undoExpiresAt - Date.now()) / 1000));
      setRemainingSeconds(remaining);
    };

    tick();
    const interval = setInterval(tick, 1000);

    return () => clearInterval(interval);
  }, [undoExpiresAt]);

  // D-12: Auto-clear snapshot after 30s
  useEffect(() => {
    if (!undoExpiresAt) return;

    const timeout = setTimeout(() => {
      dispatch(clearQuickSetupSnapshot());
    }, undoExpiresAt - Date.now());

    return () => clearTimeout(timeout);
  }, [undoExpiresAt, dispatch]);

  const controlsBusy = saveStatus === 'saving' || exporting;

  // Track dirty state by comparing current styling to saved reference
  const isDirty =
    templateId !== savedStylingRef.current.templateId ||
    themeColor !== savedStylingRef.current.themeColor ||
    fontFamily !== savedStylingRef.current.fontFamily;
  const busyHintId = 'review-export-actions-busy-hint';
  const hasEvidence = selectedBulletCount > 0;

  const handleSave = async () => {
    setSaveStatus('saving');
    setSaveError(null);
    setLastAction('save');
    try {
      await onSave();
      setSaveStatus('saved');
      dispatch(showSnackbar({
        message: 'Resume saved successfully',
        severity: 'success',
        autoHideDuration: 6000
      }));
      return true;
    } catch (error) {
      setSaveStatus('error');
      setSaveError(getErrorMessage(error, 'Failed to save draft. Please retry.'));
      return false;
    }
  };

  const handleExport = async () => {
    setLastAction('export');
    const saved = await handleSave();
    if (!saved) {
      return;
    }
    setExporting(true);
    try {
      await onExport();
      setSaveStatus('exported');
      dispatch(showSnackbar({
        message: 'Resume exported successfully',
        severity: 'success',
        autoHideDuration: 6000
      }));
    } catch (error) {
      setSaveStatus('error');
      setSaveError(getErrorMessage(error, 'Failed to export resume. Please retry.'));
    } finally {
      setExporting(false);
    }
  };

  const handleRetry = () => {
    if (lastAction === 'export') {
      void handleExport();
    } else {
      void handleSave();
    }
  };

  // D-11: Clicking undo restores snapshot selections to draft, navigates to quick-setup, clears snapshot
  const handleUndo = () => {
    // First: restore the snapshot selections into the draft state
    dispatch(restoreQuickSetupFromSnapshot());
    // Second: clear the snapshot from Redux
    dispatch(clearQuickSetupSnapshot());
    // Third: navigate back to quick-setup step
    dispatch(setStep('quick-setup' as ResumeBuilderStageId));
  };

  return (
    <Box sx={(theme) => ({ color: theme.palette.semantic?.text?.strong ?? theme.palette.text.primary, position: 'relative' })}>
      {/* D-09, D-10: Undo button only visible during 30-second window */}
      {quickSetupSnapshot && remainingSeconds > 0 && (
        <Box sx={{ position: 'absolute', top: 16, right: 16, zIndex: 10 }}>
          <Button
            variant="text"
            color="secondary"
            onClick={handleUndo}
            size="small"
            sx={{ textTransform: 'none' }}
          >
            Undo Quick Setup ({remainingSeconds}s)
          </Button>
        </Box>
      )}
      <Typography variant="h5" component="h2" sx={{ fontWeight: 800, mb: 1 }}>
        Review & Export
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Customize your template, preview, and export your final resume.
      </Typography>

      {/* Template Gallery */}
      <Box sx={{ mb: 3 }}>
        <TemplateGallery
          selectedTemplateId={templateId}
          onTemplateChange={onTemplateChange}
        />
      </Box>

      <Divider sx={{ my: 2 }} />

      {/* Style Controls */}
      <Box sx={{ mb: 3 }}>
        <ResumeStyleControls
          themeColor={themeColor}
          fontFamily={fontFamily}
          onThemeColorChange={onThemeColorChange}
          onFontFamilyChange={onFontFamilyChange}
          onReset={onResetStyling}
          isDirty={isDirty}
        />
      </Box>

      <Divider sx={{ my: 2 }} />

      {/* Evidence Summary */}
      <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
        Selected Evidence
      </Typography>

      {saveStatus === 'exported' ? (
        <Alert
          severity="success"
          variant="outlined"
          sx={{ mb: 3, border: '2px solid' }}
          icon={<CheckCircleIcon fontSize="inherit" />}
        >
          <AlertTitle sx={{ fontWeight: 700 }}>Resume Exported Successfully!</AlertTitle>
          <Typography variant="body2" sx={{ mb: 1 }}>
            Your tailored resume is ready. What's next?
          </Typography>
          <List dense disablePadding>
            <ListItem disablePadding sx={{ mb: 0.5 }}>
              <ListItemIcon sx={{ minWidth: 32 }}><CheckCircleIcon sx={{ fontSize: 16 }} /></ListItemIcon>
              <ListItemText
                primary="Check your downloads folder for the PDF file."
                primaryTypographyProps={{ variant: 'body2' }}
              />
            </ListItem>
            <ListItem disablePadding sx={{ mb: 0.5 }}>
              <ListItemIcon sx={{ minWidth: 32 }}><CheckCircleIcon sx={{ fontSize: 16 }} /></ListItemIcon>
              <ListItemText
                primary="Apply for the target job using this tailored version."
                primaryTypographyProps={{ variant: 'body2' }}
              />
            </ListItem>
            <ListItem disablePadding>
              <ListItemIcon sx={{ minWidth: 32 }}><CheckCircleIcon sx={{ fontSize: 16 }} /></ListItemIcon>
              <ListItemText
                primary="Return to Dashboard to track your applications."
                primaryTypographyProps={{ variant: 'body2' }}
              />
            </ListItem>
          </List>
        </Alert>
      ) : (
        <>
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
            <Typography variant="body2">{selectedSkillCount} selected skills</Typography>
            <Typography variant="body2">{selectedProjectCount} selected projects</Typography>
            <Typography variant="body2">{visibleSectionCount} visible sections</Typography>
          </Stack>
        </>
      )}

      {saveStatus === 'saved' && !saveError && (
        <Alert severity="success" sx={{ mb: 2 }}>
          Draft saved. You can continue editing or export now.
        </Alert>
      )}

      {saveStatus === 'error' && saveError && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={
            <Button color="inherit" size="small" onClick={handleRetry}>
              RETRY
            </Button>
          }
        >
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
        {coverLetterEnabled && onExportCoverLetter && (
          <Button
            className="workflow-review-export-cover-letter"
            type="button"
            variant="outlined"
            startIcon={<DescriptionIcon />}
            onClick={() => {
              setExportingCoverLetter(true);
              onExportCoverLetter()
                .finally(() => setExportingCoverLetter(false));
            }}
            disabled={controlsBusy || exportingCoverLetter}
            aria-describedby={controlsBusy ? busyHintId : undefined}
          >
            {exportingCoverLetter ? 'Downloading...' : 'Download Cover Letter'}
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

