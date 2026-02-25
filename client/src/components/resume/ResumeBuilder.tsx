import { useState, useEffect } from 'react';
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
  CircularProgress,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import DownloadIcon from '@mui/icons-material/Download';
import BulletSelector from './BulletSelector';
import ResumePreview from './ResumePreview';
import ResumePDF from './ResumePDF';
import { useSaveResume } from '../../hooks/useResumes';
import { useBullets } from '../../hooks/useBullets';
import { useJobs } from '../../hooks/useJobs';
import type { Resume } from '../../services/resumes';
import { pdf } from '@react-pdf/renderer';

interface ResumeBuilderProps {
  resume?: Resume;
  initialJobId?: string;
  onSaved?: (resume: Resume) => void;
}

export default function ResumeBuilder({ resume, initialJobId, onSaved }: ResumeBuilderProps) {
  const [name, setName] = useState(resume?.name || '');
  const [selectedJobId, setSelectedJobId] = useState<string>(
    resume?.jobId || initialJobId || ''
  );
  const [selectedBulletIds, setSelectedBulletIds] = useState<string[]>(
    resume?.selectedBullets || []
  );
  const [sections, setSections] = useState<Array<{ title: string; bulletIds: string[] }>>(
    resume?.sections || [
      { title: 'Experience', bulletIds: [] },
      { title: 'Projects', bulletIds: [] },
      { title: 'Skills', bulletIds: [] },
    ]
  );
  const [previewOpen, setPreviewOpen] = useState(false);

  const { bullets, loading: bulletsLoading } = useBullets();
  const { jobs, refetch: fetchJobs } = useJobs();
  const { save, loading: saveLoading } = useSaveResume();

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  useEffect(() => {
    if (resume) {
      setName(resume.name);
      setSelectedJobId(resume.jobId || '');
      setSelectedBulletIds(resume.selectedBullets);
      setSections(
        resume.sections.length > 0
          ? resume.sections
          : [
              { title: 'Experience', bulletIds: [] },
              { title: 'Projects', bulletIds: [] },
              { title: 'Skills', bulletIds: [] },
            ]
      );
    }
  }, [resume]);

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

    const saved = await save(resume?.id, data);
    if (saved && onSaved) {
      onSaved(saved);
    }
  };

  const handleBulletSelectionChange = (ids: string[]) => {
    setSelectedBulletIds(ids);
    // Auto-distribute bullets to sections
    const len = ids.length;
    const experienceBullets = ids.slice(0, Math.ceil(len / 2));
    const projectBullets = ids.slice(Math.ceil(len / 2), Math.ceil(len * 0.75));
    const skillsBullets = ids.slice(Math.ceil(len * 0.75));

    setSections([
      { title: 'Experience', bulletIds: experienceBullets },
      { title: 'Projects', bulletIds: projectBullets },
      { title: 'Skills', bulletIds: skillsBullets },
    ]);
  };

  const handleExportPDF = async () => {
    const doc = (
      <ResumePDF
        name={name}
        job={selectedJob}
        bullets={selectedBullets}
        sections={sections}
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
        {/* Left Panel: Bullet Selector */}
        <Grid size={{ xs: 12, md: 6 }} sx={{ height: '100%', minHeight: 500 }}>
          {bulletsLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress />
            </Box>
          ) : (
            <BulletSelector
              bullets={bullets}
              selectedIds={selectedBulletIds}
              onSelectionChange={handleBulletSelectionChange}
              jobId={selectedJobId || undefined}
            />
          )}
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

            {/* Sections Preview */}
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Sections
              </Typography>
              {sections.map((section, index) => (
                <Box key={index} sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" color="primary" sx={{ mb: 1 }}>
                    {section.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {section.bulletIds.length} bullets
                  </Typography>
                </Box>
              ))}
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
      />
    </Box>
  );
}
