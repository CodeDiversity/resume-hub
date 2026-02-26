import { useState } from 'react';
import {
  Box,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
  Fab,
  Alert,
  Paper,
  Skeleton,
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
} from '../features/applications/applicationsApi';
import { ApplicationKanban } from '../features/applications/components/ApplicationKanban';
import { ApplicationList } from '../features/applications/components/ApplicationList';
import { ApplicationForm } from '../features/applications/components/ApplicationForm';
import type { Application, CreateApplicationDto, UpdateApplicationDto } from '../services/applications';

export function ApplicationsPage() {
  const [view, setView] = useState<'kanban' | 'list'>('kanban');
  const [formOpen, setFormOpen] = useState(false);
  const [editingApplication, setEditingApplication] = useState<Application | undefined>();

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
      } else {
        await createApplication(data as CreateApplicationDto).unwrap();
      }
      setFormOpen(false);
    } catch {
      // Error handling
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this application?')) {
      try {
        await deleteApplication(id).unwrap();
      } catch {
        // Error handling
      }
    }
  };

  const handleUpdateStage = async (id: string, stage: Application['stage']) => {
    try {
      await updateStage({ id, stage }).unwrap();
    } catch {
      // Error handling
    }
  };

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

      {view === 'kanban' ? (
        <ApplicationKanban
          applications={applications}
          onUpdateStage={handleUpdateStage}
          onDelete={handleDelete}
          onEdit={handleEdit}
        />
      ) : (
        <ApplicationList
          applications={applications}
          onDelete={handleDelete}
          onEdit={handleEdit}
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
    </Box>
  );
}
