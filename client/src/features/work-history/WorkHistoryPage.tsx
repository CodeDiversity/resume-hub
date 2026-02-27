import { useState, useEffect } from 'react';
import { Box, Typography, CircularProgress, Alert } from '@mui/material';
import {
  getWorkHistoryList,
  createWorkHistory,
  updateWorkHistory,
  deleteWorkHistory,
  type WorkHistory,
  type CreateWorkHistoryDto,
} from '../../services/workHistory';
import WorkHistoryList from './components/WorkHistoryList';
import WorkHistoryForm from './components/WorkHistoryForm';

export default function WorkHistoryPage() {
  const [workHistory, setWorkHistory] = useState<WorkHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | undefined>();
  const [formOpen, setFormOpen] = useState(false);
  const [editingWorkHistory, setEditingWorkHistory] = useState<WorkHistory | null>(null);

  const fetchWorkHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getWorkHistoryList();
      setWorkHistory(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load work history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkHistory();
  }, []);

  const handleAdd = () => {
    setEditingWorkHistory(null);
    setFormError(undefined);
    setFormOpen(true);
  };

  const handleEdit = (item: WorkHistory) => {
    setEditingWorkHistory(item);
    setFormError(undefined);
    setFormOpen(true);
  };

  const handleClose = () => {
    setFormOpen(false);
    setEditingWorkHistory(null);
    setFormError(undefined);
  };

  const handleSubmit = async (data: CreateWorkHistoryDto) => {
    try {
      setFormError(undefined);
      if (editingWorkHistory) {
        const updated = await updateWorkHistory(editingWorkHistory.id, data);
        setWorkHistory((prev) =>
          prev.map((item) => (item.id === editingWorkHistory.id ? updated : item))
        );
      } else {
        const created = await createWorkHistory(data);
        setWorkHistory((prev) => [...prev, created]);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save work history';
      setFormError(message);
      throw err;
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this work history entry?')) {
      return;
    }

    try {
      await deleteWorkHistory(id);
      setWorkHistory((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete work history');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 3 }}>
        Work History
      </Typography>
      <WorkHistoryList
        workHistory={workHistory}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onAdd={handleAdd}
      />
      <WorkHistoryForm
        open={formOpen}
        onClose={handleClose}
        onSubmit={handleSubmit}
        editingWorkHistory={editingWorkHistory}
        error={formError}
      />
    </Box>
  );
}
