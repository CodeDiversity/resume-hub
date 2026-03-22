import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  CircularProgress,
} from '@mui/material';
import { useDeleteCoverLetterTemplateMutation } from '@/features/coverLetters/coverLetterTemplatesApi';
import type { CoverLetterTemplate } from '@/features/coverLetters/types/coverLetter';
import { useAppDispatch } from '@/app/hooks';
import { showSnackbar } from '@/features/ui/uiSlice';

interface DeleteTemplateDialogProps {
  open: boolean;
  onClose: () => void;
  template: CoverLetterTemplate | null;
}

export default function DeleteTemplateDialog({
  open,
  onClose,
  template,
}: DeleteTemplateDialogProps) {
  const dispatch = useAppDispatch();
  const [deleteTemplate, { isLoading }] = useDeleteCoverLetterTemplateMutation();

  const handleDelete = async () => {
    if (!template) return;
    try {
      await deleteTemplate(template.id).unwrap();
      dispatch(showSnackbar({ message: 'Template deleted', severity: 'success' }));
      onClose();
    } catch {
      dispatch(showSnackbar({ message: 'Failed to delete template', severity: 'error' }));
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle color="error">Delete Template?</DialogTitle>
      <DialogContent>
        <DialogContentText>
          This will permanently delete "{template?.name}". If any applications are linked to
          this template, they will be unlinked. This action cannot be undone.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button
          onClick={handleDelete}
          variant="contained"
          color="error"
          disabled={isLoading}
        >
          {isLoading ? <CircularProgress size={24} /> : 'Delete Template'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
