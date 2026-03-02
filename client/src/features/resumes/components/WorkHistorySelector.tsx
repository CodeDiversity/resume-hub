import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Checkbox,
  List,
  ListItem,
  ListItemText,
  Chip,
  Button,
  CircularProgress,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import WorkHistoryIcon from '@mui/icons-material/WorkHistory';
import { getWorkHistoryList, type WorkHistory, type Bullet } from '../../../services/workHistory';

interface WorkHistorySelectorProps {
  selectedBulletIds: string[];
  onSelectionChange: (ids: string[]) => void;
}

function formatDateRange(startDate: string, endDate: string | null): string {
  const start = new Date(startDate);
  const startStr = start.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  if (!endDate) {
    return `${startStr} - Present`;
  }
  const end = new Date(endDate);
  const endStr = end.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  return `${startStr} - ${endStr}`;
}

function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
}

export default function WorkHistorySelector({
  selectedBulletIds,
  onSelectionChange,
}: WorkHistorySelectorProps) {
  const [workHistory, setWorkHistory] = useState<WorkHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWorkHistory = async () => {
      try {
        setLoading(true);
        const data = await getWorkHistoryList();
        setWorkHistory(data);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch work history:', err);
        setError('Failed to load work history');
      } finally {
        setLoading(false);
      }
    };
    fetchWorkHistory();
  }, []);

  // Get all bullet IDs from a specific job
  const getJobBulletIds = (job: WorkHistory): string[] => {
    return job.bullets?.map((b) => b.id) || [];
  };

  // Check if all bullets for a job are selected
  const isJobFullySelected = (job: WorkHistory): boolean => {
    const jobBulletIds = getJobBulletIds(job);
    if (jobBulletIds.length === 0) return false;
    return jobBulletIds.every((id) => selectedBulletIds.includes(id));
  };

  // Check if some bullets for a job are selected (indeterminate state)
  const isJobPartiallySelected = (job: WorkHistory): boolean => {
    const jobBulletIds = getJobBulletIds(job);
    if (jobBulletIds.length === 0) return false;
    const selectedCount = jobBulletIds.filter((id) => selectedBulletIds.includes(id)).length;
    return selectedCount > 0 && selectedCount < jobBulletIds.length;
  };

  // Handle job-level checkbox toggle
  const handleJobToggle = (job: WorkHistory) => {
    const jobBulletIds = getJobBulletIds(job);
    if (jobBulletIds.length === 0) return;

    const allSelected = isJobFullySelected(job);
    let newSelectedIds: string[];

    if (allSelected) {
      // Deselect all bullets for this job
      newSelectedIds = selectedBulletIds.filter((id) => !jobBulletIds.includes(id));
    } else {
      // Select all bullets for this job (merge with existing selection)
      const existingIds = new Set(selectedBulletIds);
      jobBulletIds.forEach((id) => existingIds.add(id));
      newSelectedIds = Array.from(existingIds);
    }

    onSelectionChange(newSelectedIds);
  };

  // Handle individual bullet toggle
  const handleBulletToggle = (bulletId: string) => {
    let newSelectedIds: string[];
    if (selectedBulletIds.includes(bulletId)) {
      newSelectedIds = selectedBulletIds.filter((id) => id !== bulletId);
    } else {
      newSelectedIds = [...selectedBulletIds, bulletId];
    }
    onSelectionChange(newSelectedIds);
  };

  // Get total selected bullets from work history
  const totalSelectedWHBullets = workHistory.reduce((count, job) => {
    const jobBullets = getJobBulletIds(job);
    return count + jobBullets.filter((id) => selectedBulletIds.includes(id)).length;
  }, 0);

  if (loading) {
    return (
      <Paper variant="outlined" sx={{ p: 2, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress size={24} />
      </Paper>
    );
  }

  if (error) {
    return (
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography color="error">{error}</Typography>
      </Paper>
    );
  }

  return (
    <Paper variant="outlined" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <WorkHistoryIcon color="primary" />
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Work History
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary">
          {totalSelectedWHBullets} bullets selected from {workHistory.length} job(s)
        </Typography>
      </Box>

      <Box sx={{ flex: 1, overflow: 'auto', p: 1 }}>
        {workHistory.length === 0 ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              No work history entries yet.
            </Typography>
            <Button
              variant="outlined"
              href="/work-history"
              size="small"
            >
              Add Work History
            </Button>
          </Box>
        ) : (
          workHistory.map((job) => {
            const allSelected = isJobFullySelected(job);
            const someSelected = isJobPartiallySelected(job);
            const bulletCount = job.bullets?.length || 0;

            return (
              <Accordion key={job.id} sx={{ mb: 1 }}>
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon />}
                  sx={{
                    '& .MuiAccordionSummary-content': {
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                    },
                  }}
                >
                  <Checkbox
                    checked={allSelected}
                    indeterminate={someSelected}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleJobToggle(job);
                    }}
                    size="small"
                  />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="subtitle2" noWrap>
                      {job.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" noWrap>
                      {job.company} | {formatDateRange(job.startDate, job.endDate)}
                    </Typography>
                  </Box>
                  <Chip
                    label={`${bulletCount} bullets`}
                    size="small"
                    variant="outlined"
                    sx={{ ml: 1 }}
                  />
                </AccordionSummary>
                <AccordionDetails sx={{ pt: 0 }}>
                  {bulletCount === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ pl: 4 }}>
                      No bullets linked to this job. Link bullets in Work History.
                    </Typography>
                  ) : (
                    <List dense disablePadding>
                      {job.bullets?.map((bullet: Bullet) => (
                        <ListItem key={bullet.id} sx={{ px: 2 }}>
                          <Checkbox
                            edge="start"
                            checked={selectedBulletIds.includes(bullet.id)}
                            onChange={() => handleBulletToggle(bullet.id)}
                            size="small"
                          />
                          <ListItemText
                            primary={
                              <Typography variant="body2">
                                {truncateText(bullet.text, 100)}
                              </Typography>
                            }
                          />
                        </ListItem>
                      ))}
                    </List>
                  )}
                </AccordionDetails>
              </Accordion>
            );
          })
        )}
      </Box>
    </Paper>
  );
}
