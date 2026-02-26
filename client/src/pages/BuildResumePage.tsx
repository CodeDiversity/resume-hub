import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Container,
  Alert,
} from '@mui/material';
import ResumeBuilder from '../features/resumes/components/ResumeBuilder';
import { useGetResumeQuery } from '../features/resumes/resumesApi';
import type { Resume } from '../services/resumes';
import { BreadcrumbsNav, type BreadcrumbItem } from '../components/common/BreadcrumbsNav';

export default function BuildResumePage() {
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get('job');

  const resumeId = searchParams.get('resume');
  const { data: resume, isLoading: loading, error } = useGetResumeQuery(resumeId || '', { skip: !resumeId });

  const [savedResume, setSavedResume] = useState<Resume | undefined>(resume ?? undefined);

  useEffect(() => {
    if (resume) {
      setSavedResume(resume);
    }
  }, [resume]);

  const handleSaved = (newResume: Resume) => {
    setSavedResume(newResume);
  };

  const breadcrumbs: BreadcrumbItem[] = [
    { label: 'Dashboard', to: '/dashboard' },
    { label: 'Resume Builder' },
  ];

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography>Loading...</Typography>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <BreadcrumbsNav items={breadcrumbs} />

      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
          Build Resume
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Select bullets from your library and arrange them for your target job
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {(error as Error)?.message || 'Failed to load resume'}
        </Alert>
      )}

      <ResumeBuilder
        resume={savedResume}
        initialJobId={jobId || undefined}
        onSaved={handleSaved}
      />
    </Container>
  );
}
