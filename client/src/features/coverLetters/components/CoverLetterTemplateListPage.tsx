import { useState } from 'react';
import { Box, Typography, Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import {
  useCreateCoverLetterTemplateMutation,
  useUpdateCoverLetterTemplateMutation,
  useDeleteCoverLetterTemplateMutation,
  useCloneCoverLetterTemplateMutation,
} from '@/features/coverLetters/coverLetterTemplatesApi';
import type { CoverLetterTemplate } from '@/features/coverLetters/types/coverLetter';
import { useAppDispatch } from '@/app/hooks';
import { showSnackbar } from '@/features/ui/uiSlice';
import TemplateTable from './TemplateTable';
import TemplateFormDialog from './TemplateFormDialog';
import DeleteTemplateDialog from './DeleteTemplateDialog';

export default function CoverLetterTemplateListPage() {
  const dispatch = useAppDispatch();
  const [formOpen, setFormOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<CoverLetterTemplate | null>(null);
  const [cloningTemplate, setCloningTemplate] = useState<CoverLetterTemplate | null>(null);
  const [isCloning, setIsCloning] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingTemplate, setDeletingTemplate] = useState<CoverLetterTemplate | null>(null);

  const [createTemplate] = useCreateCoverLetterTemplateMutation();
  const [updateTemplate] = useUpdateCoverLetterTemplateMutation();
  const [deleteTemplate] = useDeleteCoverLetterTemplateMutation();
  const [cloneTemplate] = useCloneCoverLetterTemplateMutation();

  const handleEdit = (template: CoverLetterTemplate) => {
    setEditingTemplate(template);
    setFormOpen(true);
  };

  const handleCloneClick = async (template: CoverLetterTemplate) => {
    try {
      const result = await cloneTemplate(template.id).unwrap();
      setCloningTemplate(result);
      setIsCloning(true);
      setFormOpen(true);
    } catch {
      dispatch(showSnackbar({ message: 'Failed to clone template', severity: 'error' }));
    }
  };

  const handleDeleteClick = (template: CoverLetterTemplate) => {
    setDeletingTemplate(template);
    setDeleteDialogOpen(true);
  };

  const handleFormClose = () => {
    setFormOpen(false);
    setEditingTemplate(null);
    setCloningTemplate(null);
    setIsCloning(false);
  };

  const handleDeleteClose = () => {
    setDeleteDialogOpen(false);
    setDeletingTemplate(null);
  };

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
        }}
      >
        <Typography variant="h4">Cover Letter Templates</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setFormOpen(true)}
        >
          Create Template
        </Button>
      </Box>

      <TemplateTable onEdit={handleEdit} onDelete={handleDeleteClick} onClone={handleCloneClick} />

      <TemplateFormDialog
        open={formOpen}
        onClose={handleFormClose}
        editingTemplate={cloningTemplate || editingTemplate}
        isCloning={isCloning}
      />

      <DeleteTemplateDialog
        open={deleteDialogOpen}
        onClose={handleDeleteClose}
        template={deletingTemplate}
      />
    </Box>
  );
}
