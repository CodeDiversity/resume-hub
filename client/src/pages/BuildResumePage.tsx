import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Box,
  Typography,
  Container,
  Alert,
  Skeleton,
  Paper,
} from "@mui/material";
import ResumeBuilder from "@/features/resumes/components/ResumeBuilder";
import QuickSetupShell from "@/features/resumes/components/build-resume/QuickSetupShell";
import { useGetResumeQuery } from "@/features/resumes/resumesApi";
import type { Resume } from "@/services/resumes";
import {
  BreadcrumbsNav,
  type BreadcrumbItem,
} from "@/components/common/BreadcrumbsNav";

export default function BuildResumePage() {
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get("job");

  const resumeId = searchParams.get("resume");
  const {
    data: resume,
    isLoading: loading,
    error,
  } = useGetResumeQuery(resumeId || "", { skip: !resumeId });

  const [savedResume, setSavedResume] = useState<Resume | undefined>(resume);

  const isQuickSetup = !resumeId && !jobId;

  const handleSaved = (newResume: Resume) => {
    setSavedResume(newResume);
  };

  const breadcrumbs: BreadcrumbItem[] = [
    { label: "Dashboard", to: "/dashboard" },
    { label: "Resume Builder" },
  ];

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Skeleton
          variant="text"
          width={200}
          height={40}
          animation="wave"
          sx={{ mb: 2 }}
        />
        <Skeleton
          variant="text"
          width={300}
          height={24}
          animation="wave"
          sx={{ mb: 4 }}
        />
        <Paper sx={{ p: 3 }}>
          <Skeleton
            variant="text"
            width="30%"
            height={32}
            animation="wave"
            sx={{ mb: 2 }}
          />
          <Skeleton
            variant="rectangular"
            height={200}
            animation="wave"
            sx={{ mb: 2 }}
          />
          <Skeleton variant="text" width="60%" height={24} animation="wave" />
        </Paper>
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
          {(error as Error)?.message || "Failed to load resume"}
        </Alert>
      )}

      {isQuickSetup ? (
        <QuickSetupShell />
      ) : (
        <ResumeBuilder
          resume={savedResume}
          initialJobId={jobId || undefined}
          onSaved={handleSaved}
        />
      )}
    </Container>
  );
}
