import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Switch,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Checkbox,
  List,
  ListItem,
  ListItemText,
  Button,
  alpha,
} from '@mui/material';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import AddIcon from '@mui/icons-material/Add';
import { useResumeBuilderDraft } from '@/features/resumes/hooks/useResumeBuilderDraft';
import { getWorkHistoryList, type WorkHistoryWithBullets, type Bullet } from '@/services/workHistory';
import { useSmartDefaultsContext } from '../SmartDefaultsContext';

/**
 * WorkHistoryCard - Interactive toggle card for Work History section in Quick Setup.
 *
 * Implements:
 * - D-01: Toggle switch (left) + section name + bullet count (center) + expand chevron (right)
 * - D-05: Work History deselection uses Accordion pattern per WorkHistorySelector.tsx
 * - D-07: Toggle OFF sets empty array; toggle ON populates with all items; expand state does NOT affect draft
 * - D-03: Empty sections show collapsed card with "Add Work History" button and dashed border
 */
export default function WorkHistoryCard() {
  const [workHistory, setWorkHistory] = useState<WorkHistoryWithBullets[]>([]);
  const { draft, actions } = useResumeBuilderDraft(undefined);
  const selectedBulletIds = draft.selections?.workHistoryBulletIds ?? [];
  const { isAutoSelected, selectedJobTitle } = useSmartDefaultsContext();

  useEffect(() => {
    getWorkHistoryList()
      .then(async (list) => {
        // getWorkHistoryList returns WorkHistory[], need to fetch bullets per job
        // For simplicity in Phase 138, use workHistory.bullets if available, else empty
        const withBullets: WorkHistoryWithBullets[] = list.map((w) => ({
          ...w,
          bullets: (w as WorkHistoryWithBullets).bullets || [],
        }));
        setWorkHistory(withBullets);
      })
      .catch(() => setWorkHistory([]));
  }, []);

  const hasWorkHistory = workHistory.length > 0;

  // Determine initial toggle state based on whether any bullets are selected
  // Note: must be declared before any conditional returns (Rules of Hooks)
  const [toggleOn, setToggleOn] = useState(selectedBulletIds.length > 0);
  const [expanded, setExpanded] = useState(false);
  const [expandedJobId, setExpandedJobId] = useState<string | null>(null);

  // If there are no work history entries at all, show empty dashed card (D-03)
  if (!hasWorkHistory) {
    return (
      <Paper
        variant="outlined"
        sx={{
          p: 2,
          borderStyle: 'dashed',
          borderColor: (theme) => alpha(theme.palette.primary.main, 0.32),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Button startIcon={<AddIcon />}>Add Work History</Button>
      </Paper>
    );
  }

  const handleToggleChange = (_: React.ChangeEvent<HTMLInputElement>, checked: boolean) => {
    setToggleOn(checked);
    if (!checked) {
      // D-07: empty when OFF
      actions.setWorkHistoryBulletIds([]);
      setExpanded(false);
    } else {
      // D-07: all when ON
      const allBulletIds = workHistory.flatMap((job) => job.bullets?.map((b) => b.id) || []);
      actions.setWorkHistoryBulletIds(allBulletIds);
    }
  };

  // Get all bullet IDs from a specific job
  const getJobBulletIds = (job: WorkHistoryWithBullets): string[] => {
    return job.bullets?.map((b) => b.id) || [];
  };

  // Check if all bullets for a job are selected
  const isJobFullySelected = (job: WorkHistoryWithBullets): boolean => {
    const jobBulletIds = getJobBulletIds(job);
    if (jobBulletIds.length === 0) return false;
    return jobBulletIds.every((id) => selectedBulletIds.includes(id));
  };

  // Check if some bullets for a job are selected (indeterminate state)
  const isJobPartiallySelected = (job: WorkHistoryWithBullets): boolean => {
    const jobBulletIds = getJobBulletIds(job);
    if (jobBulletIds.length === 0) return false;
    const selectedCount = jobBulletIds.filter((id) => selectedBulletIds.includes(id)).length;
    return selectedCount > 0 && selectedCount < jobBulletIds.length;
  };

  // Handle job-level checkbox toggle
  const handleJobToggle = (job: WorkHistoryWithBullets) => {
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

    actions.setWorkHistoryBulletIds(newSelectedIds);
  };

  // Handle individual bullet toggle
  const handleBulletToggle = (bulletId: string) => {
    let newSelectedIds: string[];
    if (selectedBulletIds.includes(bulletId)) {
      newSelectedIds = selectedBulletIds.filter((id) => id !== bulletId);
    } else {
      newSelectedIds = [...selectedBulletIds, bulletId];
    }
    actions.setWorkHistoryBulletIds(newSelectedIds);
  };

  // Get total selected bullets from work history
  const totalSelectedBullets = workHistory.reduce((count, job) => {
    const jobBullets = getJobBulletIds(job);
    return count + jobBullets.filter((id) => selectedBulletIds.includes(id)).length;
  }, 0);

  return (
    <>
      <Paper
        variant="outlined"
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderColor: (theme) => alpha(theme.palette.primary.main, 0.16),
        }}
      >
        <Switch checked={toggleOn} onChange={handleToggleChange} />
        <Box sx={{ flex: 1, mx: 2 }}>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            Work History
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {selectedJobTitle
              ? `${totalSelectedBullets} bullets match ${selectedJobTitle}`
              : `${totalSelectedBullets} bullets selected`}
          </Typography>
        </Box>
        <IconButton
          onClick={() => setExpanded(toggleOn ? !expanded : false)}
          disabled={!toggleOn}
        >
          <ExpandMoreRoundedIcon
            sx={{ transform: expanded ? 'rotate(180deg)' : 'none' }}
          />
        </IconButton>
      </Paper>

      {expanded && toggleOn && (
        <Paper
          variant="outlined"
          sx={{
            p: 2,
            borderColor: (theme) => alpha(theme.palette.primary.main, 0.08),
          }}
        >
          {workHistory.map((job) => {
            const jobFullySelected = isJobFullySelected(job);
            const jobPartiallySelected = isJobPartiallySelected(job);

            return (
              <Accordion
                key={job.id}
                expanded={expandedJobId === job.id}
                onChange={(_, isExpanded) => setExpandedJobId(isExpanded ? job.id : null)}
                disableGutters
                sx={{
                  mb: 0.5,
                  '&.MuiAccordion-root': { '&:before': { display: 'none' } },
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreRoundedIcon />}
                  sx={{
                    '& .MuiAccordionSummary-content': {
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      my: 0.5,
                    },
                  }}
                >
                  <Checkbox
                    checked={jobFullySelected}
                    indeterminate={jobPartiallySelected}
                    onChange={() => handleJobToggle(job)}
                    size="small"
                    sx={{ py: 0, my: 0 }}
                  />
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle2">{job.title}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {job.company}
                    </Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    {job.bullets?.length || 0} bullets
                  </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ pt: 0, pl: 6, pr: 1 }}>
                  {job.bullets && job.bullets.length > 0 ? (
                    <List dense disablePadding>
                      {job.bullets.map((bullet: Bullet) => (
                        <ListItem key={bullet.id} sx={{ px: 0, py: 0.5 }}>
                          <Checkbox
                            checked={selectedBulletIds.includes(bullet.id)}
                            onChange={() => handleBulletToggle(bullet.id)}
                            size="small"
                            sx={{ py: 0, my: 0 }}
                          />
                          <ListItemText
                            primary={bullet.text}
                            sx={{
                              my: 0,
                              pl: 0.5,
                              bgcolor: isAutoSelected('bullet', bullet.id)
                                ? (theme) => alpha(theme.palette.primary.main, 0.08)
                                : undefined,
                              borderRadius: 1,
                              pr: 1,
                            }}
                            title={isAutoSelected('bullet', bullet.id) ? 'Auto-selected based on job keywords — click to deselect' : undefined}
                          />
                        </ListItem>
                      ))}
                    </List>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No bullets linked to this job.
                    </Typography>
                  )}
                </AccordionDetails>
              </Accordion>
            );
          })}
        </Paper>
      )}
    </>
  );
}
