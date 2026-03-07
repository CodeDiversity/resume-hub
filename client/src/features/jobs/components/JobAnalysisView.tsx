import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Paper,
  Chip,
  Stack,
  Alert,
  CircularProgress,
  Divider,
  Grid,
  Card,
  CardContent,
  Button,
} from "@mui/material";
import {
  LightbulbOutlined as LightbulbIcon,
  AddCircleOutline as AddIcon,
  EditNote as CreateIcon,
  CheckCircleOutline as DoneIcon,
  Refresh as RefreshIcon,
  Edit as EditIcon,
} from "@mui/icons-material";
import HighlightedText from "@/features/jobs/components/HighlightedText";
import { MatchGauge } from "@/features/jobs/components/MatchGauge";
import { MatchComparison } from "@/features/jobs/components/MatchComparison";
import { MatchBreakdown } from "@/features/jobs/components/MatchBreakdown";
import { useSharedJobAnalysis } from "@/features/jobs/hooks/useSharedJobAnalysis";
import { ActionType, SuggestionCategory } from "@/features/jobs/jobsApi";
import { useGetResumesQuery } from "@/features/resumes/resumesApi";
import type { Job } from "@/services/jobs";
import type { Suggestion } from "@/features/jobs/jobsApi";

interface JobAnalysisViewProps {
  job: Job;
}

const SuggestionItem: React.FC<{
  suggestion: Suggestion;
  jobId: string;
  resumeId?: string;
}> = ({ suggestion, jobId, resumeId }) => {
  const navigate = useNavigate();

  const getIcon = () => {
    switch (suggestion.action) {
      case ActionType.ADD_TO_RESUME:
        return <AddIcon color="primary" />;
      case ActionType.CREATE_CONTENT:
        return <CreateIcon color="warning" />;
      case ActionType.UPDATE_SKILLS:
        return <DoneIcon color="success" />;
      default:
        return <LightbulbIcon />;
    }
  };

  const getButtonText = () => {
    switch (suggestion.action) {
      case ActionType.ADD_TO_RESUME:
        return "Add to Resume";
      case ActionType.CREATE_CONTENT:
        return suggestion.metadata.category === "SOFT"
          ? "Add Skill"
          : "Add Bullet";
      case ActionType.UPDATE_SKILLS:
        return "Update Skills";
      default:
        return "Take Action";
    }
  };

  const handleAction = () => {
    const baseUrl = "/resumes/build";
    const params = new URLSearchParams();
    params.append("job", jobId);
    if (resumeId) params.append("resume", resumeId);

    if (suggestion.action === ActionType.ADD_TO_RESUME) {
      if (suggestion.metadata.bulletId) {
        params.append("autoAdd", suggestion.metadata.bulletId);
        params.append("type", "bullet");
      } else if (suggestion.metadata.skillId) {
        params.append("autoAdd", suggestion.metadata.skillId);
        params.append("type", "skill");
      }
    } else if (suggestion.action === ActionType.CREATE_CONTENT) {
      const keyword = suggestion.metadata.keyword;
      const category = suggestion.metadata.category;
      if (keyword) {
        params.append("autoCreate", category === "SOFT" ? "skill" : "bullet");
        params.append("keyword", keyword);
      }
    }

    navigate(`${baseUrl}?${params.toString()}`);
  };

  return (
    <Card
      variant="outlined"
      sx={{
        mb: 2,
        borderLeft: "4px solid",
        borderColor:
          suggestion.category === SuggestionCategory.CONTENT_GAP
            ? "warning.main"
            : "primary.main",
      }}
    >
      <CardContent sx={{ py: 1.5, "&:last-child": { pb: 1.5 } }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
            <Box sx={{ mt: 0.5 }}>{getIcon()}</Box>
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: "bold" }}>
                {suggestion.title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {suggestion.description}
              </Typography>
            </Box>
          </Box>
          <Button
            size="small"
            variant="text"
            sx={{ ml: 2, whiteSpace: "nowrap" }}
            onClick={handleAction}
          >
            {getButtonText()}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

const JobAnalysisView: React.FC<JobAnalysisViewProps> = ({ job }) => {
  const navigate = useNavigate();

  // Use the shared hook for canonical saved-job analysis state
  const { state, data: analysis, refetch } = useSharedJobAnalysis({
    jobId: job.id,
    // Skip if no job description - this is a valid "empty" case
    skip: !job.id || !job.jobDescription,
  });

  const { data: resumes = [] } = useGetResumesQuery();
  const existingResume = resumes.find((r) => r.jobId === job.id);
  const directMissing =
    analysis?.missing.filter((item) => item.gapType !== "implied_recommendation") ??
    [];

  // Use fresh keywords from analysis, fallback to job.keywords if not available yet
  const keywords = analysis?.keywords || job.keywords || [];

  const counts = keywords.reduce(
    (acc, kw) => {
      const category = kw.category.toUpperCase();
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  // Handle missing job description case
  if (!job.jobDescription) {
    return (
      <Alert severity="info" sx={{ mt: 2 }}>
        Add a job description to see the keyword analysis.
      </Alert>
    );
  }

  // Render analysis content based on shared state
  const renderAnalysisContent = () => {
    switch (state.status) {
      case 'loading':
        return (
          <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
            <CircularProgress />
          </Box>
        );
      case 'error':
        return (
          <Alert
            severity="error"
            sx={{ mb: 3 }}
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => refetch()}
                startIcon={<RefreshIcon />}
              >
                Retry
              </Button>
            }
          >
            Failed to load match analysis. Please ensure your profile is complete.
          </Alert>
        );
      case 'empty':
        // Empty state - no analysis available yet
        return (
          <Alert severity="info" sx={{ mb: 3 }}>
            No analysis available. The analysis may still be processing or the job
            description may need to be re-parsed.
          </Alert>
        );
      case 'refreshing':
      case 'success':
        return (
          <Box sx={{ mb: 4 }}>
            {state.status === 'refreshing' && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                <CircularProgress size={24} />
              </Box>
            )}
            {analysis && (
              <>
                {/* Primary CTA: Tailor Resume */}
                <Button
                  variant="contained"
                  size="large"
                  fullWidth
                  startIcon={<EditIcon />}
                  onClick={() => {
                    const baseUrl = "/resumes/build";
                    const params = new URLSearchParams();
                    params.append("job", job.id);
                    if (existingResume?.id) {
                      params.append("resume", existingResume.id);
                    }
                    navigate(`${baseUrl}?${params.toString()}`);
                  }}
                  sx={{
                    mb: 3,
                    py: 1.5,
                    fontWeight: 600,
                    boxShadow: 2,
                    "&:hover": {
                      boxShadow: 4,
                    },
                  }}
                >
                  Tailor Resume
                </Button>

                <Grid container spacing={3} alignItems="center" sx={{ mb: 3 }}>
                  <Grid size={{ xs: 12, md: 3 }}>
                    <MatchGauge score={analysis.score} matched={analysis.matched} missing={directMissing} />
                  </Grid>
                  <Grid size={{ xs: 12, md: 9 }}>
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 2,
                        bgcolor: "primary.50",
                        borderLeft: "4px solid",
                        borderColor: "primary.main",
                      }}
                    >
                      <Typography
                        variant="subtitle1"
                        sx={{ fontWeight: "bold", mb: 1 }}
                      >
                        Match Summary
                      </Typography>
                      <Typography variant="body1">{analysis.summary}</Typography>
                    </Paper>
                  </Grid>
                </Grid>

                <MatchComparison
                  matched={analysis.matched}
                  missing={directMissing}
                  suggestions={analysis.suggestions}
                />

                <MatchBreakdown breakdown={analysis.breakdown} />

                {/* Sort suggestions by impact/priority: CONTENT_GAP first, then by action type */}
                {analysis.suggestions && analysis.suggestions.length > 0 && (() => {
                  const sortedSuggestions = [...analysis.suggestions].sort((a, b) => {
                    // CONTENT_GAP first
                    if (a.category === SuggestionCategory.CONTENT_GAP && b.category !== SuggestionCategory.CONTENT_GAP) return -1;
                    if (b.category === SuggestionCategory.CONTENT_GAP && a.category !== SuggestionCategory.CONTENT_GAP) return 1;
                    // Then by action type: CREATE_CONTENT > ADD_TO_RESUME > UPDATE_SKILLS
                    const actionOrder = { [ActionType.CREATE_CONTENT]: 0, [ActionType.ADD_TO_RESUME]: 1, [ActionType.UPDATE_SKILLS]: 2 };
                    return (actionOrder[a.action] ?? 3) - (actionOrder[b.action] ?? 3);
                  });
                  <>
                    <Typography
                      variant="h6"
                      sx={{
                        mt: 4,
                        mb: 2,
                        fontWeight: 600,
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                      }}
                    >
                      <LightbulbIcon color="primary" />
                      Actionable Insights
                    </Typography>
                    <Box sx={{ mb: 2 }}>
                      {sortedSuggestions.map((suggestion) => (
                        <SuggestionItem
                          key={suggestion.id}
                          suggestion={suggestion}
                          jobId={job.id}
                          resumeId={existingResume?.id}
                        />
                      ))}
                    </Box>
                  </>
                })()}

                <Divider sx={{ my: 4 }} />
              </>
            )}
          </Box>
        );
    }
  };

  return (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
        Match Analysis
      </Typography>

      {renderAnalysisContent()}

      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
        Keyword Highlighting
      </Typography>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Below are the keywords identified in the job description, categorized by
        their type.
      </Typography>

      <Stack
        direction="row"
        spacing={1}
        sx={{ mb: 3, flexWrap: "wrap", gap: 1 }}
      >
        {Object.entries(counts).length > 0 ? (
          Object.entries(counts).map(([category, count]) => (
            <Chip
              key={category}
              label={`${category}: ${count}`}
              variant="filled"
              size="small"
              color={
                category === "TECHNICAL"
                  ? "primary"
                  : category === "SOFT"
                    ? "secondary"
                    : category === "TOOL"
                      ? "warning"
                      : "default"
              }
              sx={{ opacity: 0.8 }}
            />
          ))
        ) : (
          <Typography variant="body2" color="text.secondary">
            No keywords detected. Try parsing the JD keywords.
          </Typography>
        )}
      </Stack>

      <Paper
        variant="outlined"
        sx={{
          p: 2,
          bgcolor: "grey.50",
          minHeight: "200px",
        }}
      >
        <HighlightedText text={job.jobDescription} highlights={keywords} />
      </Paper>
    </Box>
  );
};

export default JobAnalysisView;
