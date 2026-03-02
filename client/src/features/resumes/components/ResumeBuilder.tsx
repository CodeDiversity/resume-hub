import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  Grid,
  Paper,
  MenuItem,
  Stack,
  Alert,
  Skeleton,
  IconButton,
  Switch,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import DownloadIcon from '@mui/icons-material/Download';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import BulletSelector from './BulletSelector';
import WorkHistorySelector from './WorkHistorySelector';
import ResumePreview from './ResumePreview';
import ResumePDF from './ResumePDF';
import { useGetJobsQuery } from '../../../features/jobs/jobsApi';
import { useGetBulletsQuery } from '../../../features/bullets/bulletsApi';
import { useCreateResumeMutation, useUpdateResumeMutation } from '../../../features/resumes/resumesApi';
import type { Resume } from '../../../services/resumes';
import { getProjects } from '../../../services/projects';
import { getSkills } from '../../../services/skills';
import { getEducation } from '../../../services/education';
import { getTraining } from '../../../services/training';
import { getWorkHistoryList, type WorkHistoryWithBullets } from '../../../services/workHistory';
import type { Project } from '../../../services/projects';
import type { Skill } from '../../../services/skills';
import type { Education } from '../../../services/education';
import type { Training } from '../../../services/training';
import { pdf } from '@react-pdf/renderer';
import { useAppDispatch } from '../../../app/hooks';
import { showSnackbar } from '../../../features/ui/uiSlice';

interface SortableSectionProps {
  section: { title: string; bulletIds: string[]; visible?: boolean };
  index: number;
  totalSections: number;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onToggleVisibility: (index: number) => void;
}

function SortableSection({ section, index, totalSections, onMoveUp, onMoveDown, onToggleVisibility }: SortableSectionProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: `section-${index}` });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <Box
      ref={setNodeRef}
      style={style}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        mb: 1,
        p: 1,
        bgcolor: 'action.hover',
        borderRadius: 1,
        border: '1px solid',
        borderColor: 'divider',
      }}
    >
      <IconButton
        size="small"
        {...attributes}
        {...listeners}
        sx={{ cursor: 'grab', mr: 1 }}
      >
        <DragIndicatorIcon />
      </IconButton>
      <Switch
        checked={section.visible !== false}
        onChange={() => onToggleVisibility(index)}
        size="small"
        sx={{ mr: 1 }}
      />
      <Typography variant="subtitle2" color="primary" sx={{ flex: 1 }}>
        {section.title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>
        {section.bulletIds.length} bullets
      </Typography>
      <IconButton
        size="small"
        onClick={() => onMoveUp(index)}
        disabled={index === 0}
        sx={{ color: index === 0 ? 'disabled' : 'action.active' }}
      >
        <ArrowUpwardIcon fontSize="small" />
      </IconButton>
      <IconButton
        size="small"
        onClick={() => onMoveDown(index)}
        disabled={index === totalSections - 1}
        sx={{ color: index === totalSections - 1 ? 'disabled' : 'action.active' }}
      >
        <ArrowDownwardIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}

interface ResumeBuilderProps {
  resume?: Resume;
  initialJobId?: string;
  onSaved?: (resume: Resume) => void;
}

export default function ResumeBuilder({ resume, initialJobId, onSaved }: ResumeBuilderProps) {
  const dispatch = useAppDispatch();
  const [name, setName] = useState(resume?.name || '');
  const [selectedJobId, setSelectedJobId] = useState<string>(
    resume?.jobId || initialJobId || ''
  );
  const [selectedBulletIds, setSelectedBulletIds] = useState<string[]>(
    resume?.selectedBullets || []
  );
  const [sections, setSections] = useState<Array<{ title: string; bulletIds: string[]; visible?: boolean }>>(
    resume?.sections || [
      { title: 'Experience', bulletIds: [], visible: true },
      { title: 'Projects', bulletIds: [], visible: true },
      { title: 'Skills', bulletIds: [], visible: true },
      { title: 'Education', bulletIds: [], visible: true },
      { title: 'Training', bulletIds: [], visible: true },
      { title: 'Work History', bulletIds: [], visible: true },
    ]
  );
  const [projects, setProjects] = useState<Project[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [education, setEducation] = useState<Education[]>([]);
  const [training, setTraining] = useState<Training[]>([]);
  const [workHistory, setWorkHistory] = useState<WorkHistoryWithBullets[]>([]);
  const [previewOpen, setPreviewOpen] = useState(false);

  const { data: bullets = [], isLoading: bulletsLoading } = useGetBulletsQuery();
  const { data: jobs = [] } = useGetJobsQuery();
  const [createResume, { isLoading: createLoading }] = useCreateResumeMutation();
  const [updateResume, { isLoading: updateLoading }] = useUpdateResumeMutation();
  const saveLoading = createLoading || updateLoading;

  // Sensors for drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    if (resume) {
      setName(resume.name);
      setSelectedJobId(resume.jobId || '');
      // Deduplicate bullets when loading from resume
      setSelectedBulletIds([...new Set(resume.selectedBullets)]);
      setSections(
        resume.sections.length > 0
          ? resume.sections.map(s => ({ ...s, bulletIds: [...new Set(s.bulletIds)] }))
          : [
              { title: 'Experience', bulletIds: [], visible: true },
              { title: 'Projects', bulletIds: [], visible: true },
              { title: 'Skills', bulletIds: [], visible: true },
              { title: 'Education', bulletIds: [], visible: true },
              { title: 'Training', bulletIds: [], visible: true },
              { title: 'Work History', bulletIds: [], visible: true },
            ]
      );
    }
  }, [resume]);

  // Fetch Projects, Skills, Education, Training, and Work History on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projectsData, skillsData, educationData, trainingData, workHistoryData] = await Promise.all([
          getProjects(),
          getSkills(),
          getEducation(),
          getTraining(),
          getWorkHistoryList(),
        ]);
        setProjects(projectsData);
        setSkills(skillsData);
        setEducation(educationData);
        setTraining(trainingData);
        setWorkHistory(workHistoryData);
      } catch (error) {
        console.error('Failed to fetch section data:', error);
      }
    };
    fetchData();
  }, []);

  // Pre-select all work history bullets for new resumes
  useEffect(() => {
    if (!resume?.id && workHistory.length > 0) {
      const allWHBullets = [...new Set(workHistory.flatMap((wh) => wh.bullets?.map((b) => b.id) || []))];
      if (allWHBullets.length > 0 && selectedBulletIds.length === 0) {
        setSelectedBulletIds(allWHBullets);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resume, workHistory]);

  const selectedJob = jobs.find((j) => j.id === selectedJobId);
  const selectedBullets = bullets.filter((b) => selectedBulletIds.includes(b.id));

  const handleSave = async () => {
    if (!name.trim()) {
      return;
    }

    const data = {
      name: name.trim(),
      jobId: selectedJobId || undefined,
      selectedBullets: selectedBulletIds,
      sections,
    };

    let saved: Resume | undefined;
    if (resume?.id) {
      saved = await updateResume({ id: resume.id, data }).unwrap();
    } else {
      saved = await createResume(data).unwrap();
    }
    dispatch(showSnackbar({ message: 'Resume saved successfully!', severity: 'success' }));
    if (saved && onSaved) {
      onSaved(saved);
    }
  };

  const handleBulletSelectionChange = (ids: string[]) => {
    // Keep work history bullets in selectedBulletIds
    const workHistoryBulletIds = workHistory.flatMap(wh => wh.bullets?.map(b => b.id) || []);
    const whBullets = selectedBulletIds.filter(id => workHistoryBulletIds.includes(id));
    // Use Set to remove duplicates
    const newSelectedBulletIds = [...new Set([...whBullets, ...ids])];
    setSelectedBulletIds(newSelectedBulletIds);

    // Auto-distribute regular bullets to sections
    const len = ids.length;
    const experienceBullets = ids.slice(0, Math.ceil(len / 2));
    const projectBullets = ids.slice(Math.ceil(len / 2), Math.ceil(len * 0.75));
    const skillsBullets = ids.slice(Math.ceil(len * 0.75));

    // Preserve Work History section when updating
    const workHistorySection = sections.find(s => s.title === 'Work History');

    setSections(prev => prev.map(section => {
      if (section.title === 'Work History') {
        return workHistorySection || section;
      }
      if (section.title === 'Experience') {
        return { ...section, bulletIds: experienceBullets };
      }
      if (section.title === 'Projects') {
        return { ...section, bulletIds: projectBullets };
      }
      if (section.title === 'Skills') {
        return { ...section, bulletIds: skillsBullets };
      }
      return section;
    }));
  };

  // Separate handler for Work History selection changes
  const handleWorkHistorySelectionChange = (whBulletIds: string[]) => {
    // Keep non-work-history bullets (from BulletSelector), add work history bullets
    const workHistoryBulletIds = workHistory.flatMap(wh => wh.bullets?.map(b => b.id) || []);
    const regularBulletIds = selectedBulletIds.filter(id => !workHistoryBulletIds.includes(id));
    // Use Set to remove duplicates
    const newSelectedBulletIds = [...new Set([...regularBulletIds, ...whBulletIds])];
    setSelectedBulletIds(newSelectedBulletIds);

    // Update only Work History section, preserve all other sections (deduplicated)
    setSections(prev => prev.map(section =>
      section.title === 'Work History'
        ? { ...section, bulletIds: [...new Set(whBulletIds)] }
        : section
    ));
  };

  // Handle section drag-drop reordering
  const handleSectionDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = sections.findIndex((_, i) => `section-${i}` === active.id);
      const newIndex = sections.findIndex((_, i) => `section-${i}` === over.id);
      if (oldIndex !== -1 && newIndex !== -1) {
        setSections((prev) => arrayMove(prev, oldIndex, newIndex));
      }
    }
  }, [sections]);

  // Move section up
  const handleMoveUp = useCallback((index: number) => {
    if (index > 0) {
      setSections((prev) => arrayMove(prev, index, index - 1));
    }
  }, []);

  // Move section down
  const handleMoveDown = useCallback((index: number) => {
    if (index < sections.length - 1) {
      setSections((prev) => arrayMove(prev, index, index + 1));
    }
  }, [sections]);

  // Toggle section visibility
  const handleToggleVisibility = useCallback((index: number) => {
    setSections((prev) =>
      prev.map((section, i) =>
        i === index ? { ...section, visible: !section.visible } : section
      )
    );
  }, []);

  const handleExportPDF = async () => {
    const doc = (
      <ResumePDF
        name={name}
        job={selectedJob}
        bullets={selectedBullets}
        sections={sections}
        projects={projects}
        skills={skills}
        education={education}
        training={training}
        workHistory={workHistory}
      />
    );
    const blob = await pdf(doc).toBlob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${name.replace(/\s+/g, '-').toLowerCase() || 'resume'}.pdf`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Box sx={{ height: '100%' }}>
      <Grid container spacing={3} sx={{ height: '100%' }}>
        {/* Left Panel: Bullet Selector and Work History */}
        <Grid size={{ xs: 12, md: 6 }} sx={{ height: '100%', minHeight: 500 }}>
          <Stack spacing={2} sx={{ height: '100%' }}>
            <Box sx={{ flex: 1, minHeight: 200 }}>
              <WorkHistorySelector
                selectedBulletIds={selectedBulletIds}
                onSelectionChange={handleWorkHistorySelectionChange}
                sectionVisible={sections.find(s => s.title === 'Experience')?.visible !== false}
              />
            </Box>
            <Box sx={{ flex: 1, minHeight: 300 }}>
              {bulletsLoading ? (
                <Paper sx={{ p: 2, height: '100%' }}>
                  <Skeleton variant="text" width="30%" height={32} sx={{ mb: 2 }} animation="wave" />
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <Box key={n} sx={{ mb: 2 }}>
                      <Skeleton variant="text" width="80%" height={24} animation="wave" />
                      <Skeleton variant="text" width="60%" height={18} animation="wave" />
                    </Box>
                  ))}
                </Paper>
              ) : (
                <BulletSelector
                  bullets={bullets}
                  selectedIds={selectedBulletIds}
                  onSelectionChange={handleBulletSelectionChange}
                  jobId={selectedJobId || undefined}
                />
              )}
            </Box>
          </Stack>
        </Grid>

        {/* Right Panel: Resume Config */}
        <Grid size={{ xs: 12, md: 6 }} sx={{ height: '100%' }}>
          <Stack spacing={2}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Resume Details
              </Typography>

              <TextField
                label="Resume Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                fullWidth
                required
                sx={{ mb: 2 }}
                placeholder="e.g., Software Engineer - Google"
              />

              <TextField
                select
                label="Target Job (optional)"
                value={selectedJobId}
                onChange={(e) => setSelectedJobId(e.target.value)}
                fullWidth
                sx={{ mb: 2 }}
              >
                <MenuItem value="">No specific job</MenuItem>
                {jobs.map((job) => (
                  <MenuItem key={job.id} value={job.id}>
                    {job.title} at {job.company}
                  </MenuItem>
                ))}
              </TextField>

              {selectedJob && (
                <Alert severity="info" sx={{ mb: 2 }}>
                  Building resume for: {selectedJob.title} at {selectedJob.company}
                </Alert>
              )}

              <Stack direction="row" spacing={2}>
                <Button
                  variant="outlined"
                  startIcon={<PictureAsPdfIcon />}
                  onClick={() => setPreviewOpen(true)}
                  disabled={selectedBulletIds.length === 0}
                >
                  Preview
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  onClick={handleExportPDF}
                  disabled={selectedBulletIds.length === 0 || !name.trim()}
                >
                  Export PDF
                </Button>
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={handleSave}
                  disabled={!name.trim() || saveLoading}
                >
                  {saveLoading ? 'Saving...' : 'Save Resume'}
                </Button>
              </Stack>
            </Paper>

            {/* Sections Preview with drag-drop reordering */}
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Sections
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Drag to reorder or use arrow buttons
              </Typography>
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleSectionDragEnd}
              >
                <SortableContext
                  items={sections.map((_, i) => `section-${i}`)}
                  strategy={verticalListSortingStrategy}
                >
                  {sections.map((section, index) => (
                    <SortableSection
                      key={`section-${index}`}
                      section={section}
                      index={index}
                      totalSections={sections.length}
                      onMoveUp={handleMoveUp}
                      onMoveDown={handleMoveDown}
                      onToggleVisibility={handleToggleVisibility}
                    />
                  ))}
                </SortableContext>
              </DndContext>
              {selectedBulletIds.length === 0 && (
                <Typography color="text.secondary">
                  Select bullets to add to your resume
                </Typography>
              )}
            </Paper>
          </Stack>
        </Grid>
      </Grid>

      {/* Preview Dialog */}
      <ResumePreview
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        name={name}
        job={selectedJob}
        bullets={selectedBullets}
        sections={sections}
        projects={projects}
        skills={skills}
        education={education}
        training={training}
        workHistory={workHistory}
      />
    </Box>
  );
}
