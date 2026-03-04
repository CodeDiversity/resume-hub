import { Box, Button, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import type { WorkHistory } from '@/services/workHistory';
import WorkHistoryCard from '@/features/work-history/components/WorkHistoryCard';

interface WorkHistoryListProps {
  workHistory: WorkHistory[];
  onEdit: (workHistory: WorkHistory) => void;
  onDelete: (id: string) => void;
  onAdd: () => void;
}

export default function WorkHistoryList({
  workHistory,
  onEdit,
  onDelete,
  onAdd,
}: WorkHistoryListProps) {
  // Sort by startDate descending (most recent first)
  const sortedWorkHistory = [...workHistory].sort(
    (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
  );

  if (sortedWorkHistory.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          py: 8,
          gap: 2,
        }}
      >
        <Typography variant="body1" color="text.secondary">
          No work history yet
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={onAdd}>
          Add Work History
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={onAdd}>
          Add Work History
        </Button>
      </Box>
      {sortedWorkHistory.map((item) => (
        <WorkHistoryCard
          key={item.id}
          workHistory={item}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </Box>
  );
}
