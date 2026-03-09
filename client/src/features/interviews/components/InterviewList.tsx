import { Box, Button, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { InterviewCard } from "@/features/interviews/components/InterviewCard";
import type { Interview } from "@/features/interviews/types";

interface InterviewListProps {
  interviews: Interview[];
  onEdit?: (interview: Interview) => void;
  onAddNew?: () => void;
}

export function InterviewList({
  interviews,
  onEdit,
  onAddNew,
}: InterviewListProps) {
  // Sort by roundNumber descending (most recent first)
  const sortedInterviews = [...interviews].sort(
    (a, b) => b.roundNumber - a.roundNumber
  );

  if (interviews.length === 0) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          py: 4,
          px: 2,
        }}
      >
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          No interviews yet
        </Typography>
        {onAddNew && (
          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={onAddNew}
          >
            Add Interview
          </Button>
        )}
      </Box>
    );
  }

  return (
    <Box sx={{ maxHeight: 300, overflowY: "auto" }}>
      {sortedInterviews.map((interview) => (
        <InterviewCard
          key={interview.id}
          interview={interview}
          onEdit={onEdit}
        />
      ))}
    </Box>
  );
}
