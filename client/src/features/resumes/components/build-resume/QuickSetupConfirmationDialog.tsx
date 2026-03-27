import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Stack,
  Alert,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

interface QuickSetupConfirmationDialogProps {
  open: boolean;
  skillCount: number;
  bulletCount: number;
  projectCount: number;
  coverLetterEnabled: boolean;
  onConfirm: () => void;
  onGoBack: () => void;
}

export default function QuickSetupConfirmationDialog({
  open,
  skillCount,
  bulletCount,
  projectCount,
  coverLetterEnabled,
  onConfirm,
  onGoBack,
}: QuickSetupConfirmationDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onGoBack}
      maxWidth="sm"
      fullWidth
      aria-labelledby="quick-setup-confirm-title"
    >
      <DialogTitle id="quick-setup-confirm-title">
        <Stack direction="row" alignItems="center" spacing={1}>
          <CheckCircleIcon color="primary" />
          <Typography variant="h6" component="span" fontWeight={700}>
            Confirm Your Selections
          </Typography>
        </Stack>
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          You're about to build a resume with the following:
        </Typography>
        <Stack spacing={1} sx={{ mb: 2 }}>
          <Alert severity="info">{skillCount} skills selected</Alert>
          <Alert severity="info">{bulletCount} bullets selected</Alert>
          <Alert severity="info">{projectCount} projects selected</Alert>
          <Alert severity={coverLetterEnabled ? 'success' : 'warning'}>
            Cover Letter: {coverLetterEnabled ? 'Enabled' : 'Disabled'}
          </Alert>
        </Stack>
        <Typography variant="caption" color="text.secondary">
          You can adjust these later on the Review & Export step.
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onGoBack} color="inherit">
          Go Back
        </Button>
        <Button onClick={onConfirm} variant="contained" color="primary">
          Confirm & Build
        </Button>
      </DialogActions>
    </Dialog>
  );
}
