import React, { useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Drawer,
  IconButton,
  Divider,
  Stack,
  Button,
  List,
  ListItem,
  ListItemIcon,
  Chip,
  Tooltip,
  ListItemSecondaryAction,
  ListItemText,
  Menu,
  MenuItem,
} from '@mui/material';
import {
  Close as CloseIcon,
  AddCircleOutline as AddIcon,
  RemoveCircleOutline as RemoveIcon,
  LightbulbOutlined as LightbulbIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Bolt as BoltIcon,
  HistoryEdu as BulletIcon,
  StarOutline as SkillIcon,
} from '@mui/icons-material';
import { MatchGauge } from '@/features/jobs/components/MatchGauge';
import { 
  analyzeResumeDraft, 
  analyzeJobMatch,
  type UserProfileData,
  type MatchedKeyword,
} from '@/features/resumes/utils/clientMatcher';
import { type Job } from '@/services/jobs';
import { type ResumeBuilderDraft } from '@/features/resumes/components/build-resume/types';
import { useResumeBuilderDraft } from '@/features/resumes/hooks/useResumeBuilderDraft';

interface TailoringPanelProps {
  open: boolean;
  onClose: () => void;
  job: Job;
  draft: ResumeBuilderDraft;
  actions: ReturnType<typeof useResumeBuilderDraft>['actions'];
  profile: UserProfileData;
  onOpenCreateBullet: (initialTags?: string[]) => void;
  onOpenCreateSkill: (initialName?: string) => void;
}

export const TailoringPanel: React.FC<TailoringPanelProps> = ({
  open,
  onClose,
  job,
  draft,
  actions,
  profile,
  onOpenCreateBullet,
  onOpenCreateSkill,
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedGap, setSelectedGap] = useState<string | null>(null);

  const draftAnalysis = useMemo(
    () => analyzeResumeDraft(job, draft, profile),
    [job, draft, profile]
  );

  const fullProfileAnalysis = useMemo(
    () => analyzeJobMatch(job, profile.bullets, profile.skills, profile.projects, profile.workHistory),
    [job, profile]
  );

  // Keywords that are in the profile but not in the draft
  const availableSuggestions = useMemo(() => {
    const draftMatchedIds = new Set(draftAnalysis.matched.map(m => m.canonicalId));
    return fullProfileAnalysis.matched.filter(m => !draftMatchedIds.has(m.canonicalId));
  }, [fullProfileAnalysis.matched, draftAnalysis.matched]);

  // Content gaps (in JD but not in profile)
  const contentGaps = fullProfileAnalysis.missing;

  const handleAddContent = (keyword: MatchedKeyword) => {
    // Find where this keyword comes from in the profile
    const source = keyword.provenance[0];
    if (!source) return;

    if (source.source === 'Bullet' || (source.source === 'WorkHistory' && source.detail.includes('bullet'))) {
      // Find the bullet in profile
      // For simplicity, we search bullets that have this keyword
      const bullet = profile.bullets.find(b => b.text.toLowerCase().includes(keyword.canonicalId.toLowerCase()));
      if (bullet) {
        const isWhBullet = profile.workHistory.some(wh => wh.bullets?.some(b => b.id === bullet.id));
        if (isWhBullet) {
          actions.setWorkHistoryBulletIds([...draft.selections.workHistoryBulletIds, bullet.id]);
          // Auto-toggle visibility for Work History section
          const whIdx = draft.sections.findIndex(s => s.type === 'work-history');
          if (whIdx !== -1 && !draft.sections[whIdx].visible) {
            actions.setSectionVisibility(whIdx, true);
          }
        } else {
          actions.setSelectedBulletIds([...draft.selections.bulletIds, bullet.id]);
          // Auto-toggle visibility for Experience section
          const expIdx = draft.sections.findIndex(s => s.type === 'experience');
          if (expIdx !== -1 && !draft.sections[expIdx].visible) {
            actions.setSectionVisibility(expIdx, true);
          }
        }
      }
    } else if (source.source === 'Skill') {
      const skill = profile.skills.find(s => s.name.toLowerCase() === keyword.canonicalId.toLowerCase());
      if (skill) {
        actions.setSelectedSkillIds([...draft.selections.skillIds, skill.id]);
        // Auto-toggle visibility for Skills section
        const skillsIdx = draft.sections.findIndex(s => s.type === 'skills');
        if (skillsIdx !== -1 && !draft.sections[skillsIdx].visible) {
          actions.setSectionVisibility(skillsIdx, true);
        }
      }
    }
  };

  const handleRemoveContent = (keyword: MatchedKeyword) => {
    // This is trickier because a keyword might come from multiple sources.
    // For now, let's just find one and remove it.
    const source = keyword.provenance[0];
    if (!source) return;

    if (source.source === 'Bullet' || (source.source === 'WorkHistory' && source.detail.includes('bullet'))) {
      const bulletId = draft.selections.workHistoryBulletIds.find(id => {
        const b = profile.bullets.find(pb => pb.id === id);
        return b?.text.toLowerCase().includes(keyword.canonicalId.toLowerCase());
      }) || draft.selections.bulletIds.find(id => {
        const b = profile.bullets.find(pb => pb.id === id);
        return b?.text.toLowerCase().includes(keyword.canonicalId.toLowerCase());
      });

      if (bulletId) {
        if (draft.selections.workHistoryBulletIds.includes(bulletId)) {
          actions.setWorkHistoryBulletIds(draft.selections.workHistoryBulletIds.filter(id => id !== bulletId));
        } else {
          actions.setSelectedBulletIds(draft.selections.bulletIds.filter(id => id !== bulletId));
        }
      }
    } else if (source.source === 'Skill') {
      const skillId = draft.selections.skillIds.find(id => {
        const s = profile.skills.find(ps => ps.id === id);
        return s?.name.toLowerCase() === keyword.canonicalId.toLowerCase();
      });
      if (skillId) {
        actions.setSelectedSkillIds(draft.selections.skillIds.filter(id => id !== skillId));
      }
    }
  };

  const handleGapClick = (event: React.MouseEvent<HTMLDivElement>, keyword: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedGap(keyword);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
    setSelectedGap(null);
  };

  const handleCreateBullet = () => {
    if (selectedGap) {
      onOpenCreateBullet([selectedGap]);
    }
    handleCloseMenu();
  };

  const handleCreateSkill = () => {
    if (selectedGap) {
      onOpenCreateSkill(selectedGap);
    }
    handleCloseMenu();
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      variant="temporary"
      sx={{
        '& .MuiDrawer-paper': {
          width: { xs: '100%', sm: 400 },
          p: 0,
        },
      }}
    >
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: 'primary.main', color: 'primary.contrastText' }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <BoltIcon />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>Tailoring Insights</Typography>
          </Stack>
          <IconButton onClick={onClose} color="inherit" size="small" aria-label="Close">
            <CloseIcon />
          </IconButton>
        </Box>

        <Box sx={{ p: 3, overflowY: 'auto', flexGrow: 1 }}>
          <Box sx={{ mb: 4, display: 'flex', justifyContent: 'center' }}>
            <MatchGauge score={draftAnalysis.score} />
          </Box>

          <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 700, mt: 2 }}>
            Selected Highlights
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
            {draftAnalysis.matched.length > 0 ? (
              draftAnalysis.matched.map((kw) => (
                <Chip
                  key={kw.canonicalId}
                  label={kw.canonicalId}
                  size="small"
                  color="success"
                  variant="filled"
                  onDelete={() => handleRemoveContent(kw)}
                  deleteIcon={<RemoveIcon />}
                  icon={<CheckIcon sx={{ fontSize: '1rem !important' }} />}
                />
              ))
            ) : (
              <Typography variant="body2" color="text.secondary">
                No keywords from the job description are currently in your resume draft.
              </Typography>
            )}
          </Box>

          <Divider sx={{ my: 3 }} />

          <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
            <LightbulbIcon color="primary" fontSize="small" />
            Suggested Additions
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            You have these keywords in your profile but they aren't in your current draft.
          </Typography>

          <List disablePadding>
            {availableSuggestions.map((kw) => (
              <ListItem
                key={kw.canonicalId}
                sx={{
                  px: 1.5,
                  py: 1,
                  mb: 1,
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 1,
                  bgcolor: 'action.hover',
                }}
              >
                <ListItemText
                  primary={
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {kw.canonicalId}
                      </Typography>
                      {kw.isPriority && (
                        <Chip label="Priority" size="small" color="primary" sx={{ height: 16, fontSize: '0.65rem' }} />
                      )}
                    </Stack>
                  }
                  secondary={
                    <Typography variant="caption" color="text.secondary">
                      Found in: {kw.provenance.map(p => p.source).join(', ')}
                    </Typography>
                  }
                />
                <ListItemSecondaryAction>
                  <Tooltip title="Add to Resume">
                    <IconButton 
                      edge="end" 
                      size="small" 
                      color="primary" 
                      onClick={() => handleAddContent(kw)}
                      aria-label="Add to Resume"
                    >
                      <AddIcon />
                    </IconButton>
                  </Tooltip>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
            {availableSuggestions.length === 0 && (
              <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                All matching profile items are already in your draft.
              </Typography>
            )}
          </List>

          <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 700, mt: 4, display: 'flex', alignItems: 'center', gap: 1 }}>
            <WarningIcon color="warning" fontSize="small" />
            Content Gaps
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            The job asks for these but they aren't in your profile yet.
          </Typography>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {contentGaps.map((kw) => (
              <Chip
                key={kw.canonicalId}
                label={kw.canonicalId}
                size="small"
                variant="outlined"
                color={kw.isPriority ? "warning" : "default"}
                onClick={(e) => handleGapClick(e, kw.canonicalId)}
                icon={<AddIcon sx={{ fontSize: '1rem !important' }} />}
                sx={{ cursor: 'pointer' }}
              />
            ))}
            {contentGaps.length === 0 && (
              <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                No gaps identified! Your profile covers the job description well.
              </Typography>
            )}
          </Box>
        </Box>

        <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'grey.50' }}>
          <Button variant="contained" fullWidth onClick={onClose}>
            Done
          </Button>
        </Box>
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleCloseMenu}
      >
        <MenuItem onClick={handleCreateSkill}>
          <ListItemIcon>
            <SkillIcon fontSize="small" />
          </ListItemIcon>
          Add as Skill
        </MenuItem>
        <MenuItem onClick={handleCreateBullet}>
          <ListItemIcon>
            <BulletIcon fontSize="small" />
          </ListItemIcon>
          Add as Bullet
        </MenuItem>
      </Menu>
    </Drawer>
  );
};
