import { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Typography,
  Button,
  Box,
  CircularProgress,
  Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import {
  getEducation,
  createEducation,
  updateEducation,
  deleteEducation,
} from '@/services/education';
import type { Education, CreateEducationDto } from '@/services/education';
import EducationList from '@/features/education/EducationList';
import EducationForm from '@/features/education/EducationForm';

export default function EducationPage() {
  const [education, setEducation] = useState<Education[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingEducation, setEditingEducation] = useState<Education | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchEducation = useCallback(async () => {
    try {
      setError(null);
      const data = await getEducation();
      setEducation(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load education');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEducation();
  }, [fetchEducation]);

  const handleAdd = () => {
    setEditingEducation(null);
    setFormError(null);
    setFormOpen(true);
  };

  const handleEdit = (edu: Education) => {
    setEditingEducation(edu);
    setFormError(null);
    setFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this education entry?')) {
      return;
    }

    try {
      await deleteEducation(id);
      setEducation(education.filter((e) => e.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete education');
    }
  };

  const handleFormSubmit = async (data: CreateEducationDto) => {
    try {
      setFormError(null);
      if (editingEducation) {
        const updated = await updateEducation(editingEducation.id, data);
        setEducation(education.map((e) => (e.id === editingEducation.id ? updated : e)));
      } else {
        const created = await createEducation(data);
        setEducation([created, ...education]);
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save education');
      throw err;
    }
  };

  const handleFormClose = () => {
    setFormOpen(false);
    setEditingEducation(null);
    setFormError(null);
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 4, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Education
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAdd}
        >
          Add Education
        </Button>
      </Box>

      {education.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 4, mb: 2 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No education entries yet
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Add your education to showcase your academic background
          </Typography>
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <EducationList
        education={education}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <EducationForm
        open={formOpen}
        onClose={handleFormClose}
        onSubmit={handleFormSubmit}
        editingEducation={editingEducation}
        error={formError || undefined}
      />
    </Container>
  );
}
