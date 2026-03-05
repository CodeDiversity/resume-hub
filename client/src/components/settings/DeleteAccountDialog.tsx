import { useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

interface DeleteAccountDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (password: string) => Promise<void>;
}

export default function DeleteAccountDialog({ open, onClose, onConfirm }: DeleteAccountDialogProps) {
  const [password, setPassword] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    if (confirmText !== 'DELETE') return;
    
    setLoading(true);
    setError(null);
    try {
      await onConfirm(password);
      // On success, the parent handles redirection/logout
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete account');
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (loading) return;
    setPassword('');
    setConfirmText('');
    setError(null);
    onClose();
  };

  const isComplete = password.length > 0 && confirmText === 'DELETE';

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle color="error.main">Delete Account</DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 1 }}>
          <DialogContentText>
            This action is <strong>PERMANENT</strong>. All your data (resumes, bullets, work history, etc.) will be lost forever.
          </DialogContentText>

          <TextField
            label="Current Password"
            type="password"
            fullWidth
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            error={!!error && error.toLowerCase().includes('password')}
            helperText={!!error && error.toLowerCase().includes('password') ? error : ''}
          />

          <Box>
            <Typography variant="body2" gutterBottom>
              To confirm, type <strong>DELETE</strong> in all caps:
            </Typography>
            <TextField
              label="Confirm by typing DELETE"
              placeholder="DELETE"
              fullWidth
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              disabled={loading}
            />
          </Box>

          {error && !error.toLowerCase().includes('password') && (
            <Typography color="error" variant="body2">
              {error}
            </Typography>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          variant="contained"
          color="error"
          onClick={handleConfirm}
          disabled={!isComplete || loading}
        >
          {loading ? 'Deleting...' : 'Delete My Account Forever'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
