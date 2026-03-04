import React, { useState } from "react";
import {
  Alert,
  Box,
  MenuItem,
  TextField,
  Typography,
  Tabs,
  Tab,
  Stack,
} from "@mui/material";
import Button from "@mui/material/Button";
import WorkHistorySelector from "@/features/resumes/components/WorkHistorySelector";
import { SelectSkillsStep } from "@/features/resumes/components/build-resume/steps/SelectSkillsStep";
import { SelectProjectsStep } from "@/features/resumes/components/build-resume/steps/SelectProjectsStep";
import type { Job } from "@/services/jobs";
import type { Skill } from "@/services/skills";
import type { Project } from "@/services/projects";

interface SelectContentStepProps {
  selectedWorkHistoryBulletIds: string[];
  selectedSkillIds: string[];
  selectedProjectIds: string[];
  highlightedBulletId?: string | null;
  expandedWorkHistoryId?: string | null;
  selectedJobId?: string | null;
  jobs: Job[];
  skills: Skill[];
  projects: Project[];
  onSelectedWorkHistoryBulletIdsChange: (ids: string[]) => void;
  onSelectedSkillIdsChange: (ids: string[]) => void;
  onSelectedProjectIdsChange: (ids: string[]) => void;
  onJobChange: (jobId: string | null) => void;
  onOpenCreateBullet: () => void;
  selectedBulletCount: number;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

export default function SelectContentStep({
  selectedWorkHistoryBulletIds,
  selectedSkillIds,
  selectedProjectIds,
  highlightedBulletId,
  expandedWorkHistoryId,
  selectedJobId,
  jobs,
  skills,
  projects,
  onSelectedWorkHistoryBulletIdsChange,
  onSelectedSkillIdsChange,
  onSelectedProjectIdsChange,
  onJobChange,
  onOpenCreateBullet,
  selectedBulletCount,
}: SelectContentStepProps) {
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const hasSelections =
    selectedBulletCount > 0 ||
    selectedSkillIds.length > 0 ||
    selectedProjectIds.length > 0;

  return (
    <Box
      sx={(theme) => ({
        color:
          theme.palette.semantic?.text?.strong ?? theme.palette.text.primary,
      })}
    >
      <Typography
        variant="h5"
        component="h2"
        sx={{ fontWeight: 800, mb: 0.75 }}
      >
        Select Content
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
        Pick the content you want to include on this resume.
      </Typography>
      <Alert severity={hasSelections ? "info" : "warning"} sx={{ mb: 1.5 }}>
        {hasSelections
          ? `Selected: ${selectedBulletCount} bullets, ${selectedSkillIds.length} skills, ${selectedProjectIds.length} projects.`
          : "Select some content to build your resume."}
      </Alert>

      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <Button variant="contained" onClick={() => onOpenCreateBullet()}>
          Add New Bullet
        </Button>
      </Stack>

      <TextField
        select
        label="Target Job"
        value={selectedJobId ?? ""}
        onChange={(event) => onJobChange(event.target.value || null)}
        fullWidth
        sx={(theme) => ({
          mb: 3,
          "& .MuiOutlinedInput-root": {
            backgroundColor:
              theme.palette.semantic?.surface?.sunken ??
              theme.palette.action.hover,
          },
        })}
      >
        <MenuItem value="">No specific job</MenuItem>
        {jobs.map((job) => (
          <MenuItem key={job.id} value={job.id}>
            {job.title} at {job.company}
          </MenuItem>
        ))}
      </TextField>

      <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          aria-label="content selection tabs"
        >
          <Tab label="Work History" />
          <Tab label="Skills" />
          <Tab label="Projects" />
        </Tabs>
      </Box>

      <CustomTabPanel value={tabValue} index={0}>
        <WorkHistorySelector
          selectedBulletIds={selectedWorkHistoryBulletIds}
          onSelectionChange={onSelectedWorkHistoryBulletIdsChange}
          highlightedBulletId={highlightedBulletId}
          expandedWorkHistoryId={expandedWorkHistoryId}
          sectionVisible
        />
      </CustomTabPanel>
      <CustomTabPanel value={tabValue} index={1}>
        <SelectSkillsStep
          skills={skills}
          selectedSkillIds={selectedSkillIds}
          onSelectedSkillIdsChange={onSelectedSkillIdsChange}
        />
      </CustomTabPanel>
      <CustomTabPanel value={tabValue} index={2}>
        <SelectProjectsStep
          projects={projects}
          selectedProjectIds={selectedProjectIds}
          onSelectedProjectIdsChange={onSelectedProjectIdsChange}
        />
      </CustomTabPanel>
    </Box>
  );
}
