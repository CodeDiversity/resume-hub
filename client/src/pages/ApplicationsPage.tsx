import { useState } from 'react';
import { useDispatch } from 'react-redux';
import {
  Box,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
  Fab,
  Alert,
  Paper,
  Skeleton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from '@mui/material';
import ViewKanbanIcon from '@mui/icons-material/ViewKanban';
import ViewListIcon from '@mui/icons-material/ViewList';
import AddIcon from '@mui/icons-material/Add';
import {
  useGetApplicationsQuery,
  useCreateApplicationMutation,
  useUpdateApplicationMutation,
  useDeleteApplicationMutation,
  useUpdateStageMutation,
} from '@/features/applications/applicationsApi';
import { ApplicationKanban } from '@/features/applications/components/ApplicationKanban';
import { ApplicationList } from '@/features/applications/components/ApplicationList';
import { ApplicationForm } from '@/features/applications/components/ApplicationForm';
import { ApplicationFilterBar } from '@/features/applications/components/ApplicationFilterBar';
import { ApplicationStats } from '@/features/applications/components/ApplicationStats';
import { showSnackbar } from '@/features/ui/uiSlice';
import type { Application, CreateApplicationDto, UpdateApplicationDto } from '@/services/applications';

function DeleteConfirmationDialog({
  open,
  onClose,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Delete Application</DialogTitle>
      <DialogContent>
        <DialogContentText>
          Are you sure you want to delete this application? This action cannot be undone.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button onClick={onConfirm} color="error" variant="contained">
          Delete
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export function ApplicationsPage() {
  const dispatch = useDispatch();
  const [view, setView] = useState<'kanban' | 'list'>('kanban');
  const [formOpen, setFormOpen] = useState(false);
  const [editingApplication, setEditingApplication] = useState<Application | undefined>();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState('');

  const { data: applications = [], isLoading, error } = useGetApplicationsQuery();
  const [createApplication] = useCreateApplicationMutation();
  const [updateApplication] = useUpdateApplicationMutation();
  const [deleteApplication] = useDeleteApplicationMutation();
  const [updateStage] = useUpdateStageMutation();

  const handleViewChange = (_: React.MouseEvent<HTMLElement>, newView: 'kanban' | 'list') => {
    if (newView) {
      setView(newView);
    }
  };

  const handleAdd = () => {
    setEditingApplication(undefined);
    setFormOpen(true);
  };

  const handleEdit = (application: Application) => {
    setEditingApplication(application);
    setFormOpen(true);
  };

  const handleSubmit = async (data: CreateApplicationDto | UpdateApplicationDto) => {
    try {
      if (editingApplication) {
        await updateApplication({
          id: editingApplication.id,
          data: data as UpdateApplicationDto,
        }).unwrap();
        dispatch(showSnackbar({ message: 'Application updated successfully', severity: 'success' }));
      } else {
        await createApplication(data as CreateApplicationDto).unwrap();
        dispatch(showSnackbar({ message: 'Application created successfully', severity: 'success' }));
      }
      setFormOpen(false);
    } catch {
      dispatch(showSnackbar({ message: editingApplication ? 'Failed to update application' : 'Failed to create application', severity: 'error' }));
    }
  };

  const handleDelete = (id: string) => {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (deletingId) {
      try {
        await deleteApplication(deletingId).unwrap();
        dispatch(showSnackbar({ message: 'Application deleted successfully', severity: 'success' }));
      } catch {
        dispatch(showSnackbar({ message: 'Failed to delete application', severity: 'error' }));
      }
    }
    setDeleteDialogOpen(false);
    setDeletingId(null);
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setDeletingId(null);
  };

  const handleUpdateStage = async (id: string, stage: Application['stage']) => {
    try {
      await updateStage({ id, stage }).unwrap();
      dispatch(showSnackbar({ message: 'Application stage updated', severity: 'success' }));
    } catch {
      dispatch(showSnackbar({ message: 'Failed to update stage', severity: 'error' }));
    }
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setStageFilter('');
  };

  // Filter applications based on search query and stage filter
  const filteredApplications = applications.filter((app) => {
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = !query ||
      app.job.title.toLowerCase().includes(query) ||
      app.job.company.toLowerCase().includes(query);
    const matchesStage = !stageFilter || app.stage === stageFilter;
    return matchesSearch && matchesStage;
  });

  if (isLoading) {
    return (
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Skeleton variant="text" width={200} height={40} animation="wave" />
        </Box>
        <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', pb: 2 }}>
          {['APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED', 'GHOSTED'].map((stage) => (
            <Paper
              key={stage}
              sx={{
                minWidth: 280,
                p: 2,
                bgcolor: 'action.hover',
              }}
            >
              <Skeleton variant="text" width="60%" height={28} sx={{ mb: 2 }} animation="wave" />
              {[1, 2, 3].map((n) => (
                <Paper key={n} sx={{ p: 1.5, mb: 1 }}>
                  <Skeleton variant="text" width="80%" height={20} animation="wave" />
                  <Skeleton variant="text" width="50%" height={16} animation="wave" />
                  <Skeleton variant="text" width="30%" height={14} sx={{ mt: 0.5 }} animation="wave" />
                </Paper>
              ))}
            </Paper>
          ))}
        </Box>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">Failed to load applications</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Applications</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAdd}
            sx={{ mr: 2 }}
          >
            Add Application
          </Button>
          <ToggleButtonGroup
            value={view}
            exclusive
            onChange={handleViewChange}
            size="small"
          >
            <ToggleButton value="kanban">
              <ViewKanbanIcon sx={{ mr: 1 }} />
              Kanban
            </ToggleButton>
            <ToggleButton value="list">
              <ViewListIcon sx={{ mr: 1 }} />
              List
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>
      </Box>

      <ApplicationStats applications={applications} />

      <ApplicationFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        stageFilter={stageFilter}
        onStageChange={setStageFilter}
      />

      {/* Empty state when filters match no applications but user has applications */}
      {filteredApplications.length === 0 && applications.length > 0 ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No applications match your search
          </Typography>
          <Button variant="outlined" onClick={handleClearFilters}>
            Clear filters
          </Button>
        </Box>
      ) : view === 'kanban' ? (
        <ApplicationKanban
          applications={filteredApplications}
          onUpdateStage={handleUpdateStage}
          onDelete={handleDelete}
          onEdit={handleEdit}
          onAdd={handleAdd}
        />
      ) : (
        <ApplicationList
          applications={filteredApplications}
          onDelete={handleDelete}
          onEdit={handleEdit}
          onAdd={handleAdd}
        />
      )}

      <Fab
        color="primary"
        sx={{ position: 'fixed', bottom: 24, right: 24 }}
        onClick={handleAdd}
      >
        <AddIcon />
      </Fab>

      <ApplicationForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
        application={editingApplication}
      />

      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onClose={handleCloseDeleteDialog}
        onConfirm={confirmDelete}
      />
    </Box>
  );
}
