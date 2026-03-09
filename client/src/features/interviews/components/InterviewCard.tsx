import {
  Card,
  CardContent,
  Typography,
  Chip,
  IconButton,
  Box,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import PhoneIcon from "@mui/icons-material/Phone";
import VideoCallIcon from "@mui/icons-material/VideoCall";
import LocationCityIcon from "@mui/icons-material/LocationCity";
import BuildIcon from "@mui/icons-material/Build";
import PsychologyIcon from "@mui/icons-material/Psychology";
import GroupsIcon from "@mui/icons-material/Groups";
import { InterviewTypes, type Interview, type InterviewType, type InterviewOutcome } from "@/features/interviews/types";

interface InterviewCardProps {
  interview: Interview;
  onEdit?: (interview: Interview) => void;
}

const INTERVIEW_TYPE_ICONS: Record<InterviewType, React.ReactNode> = {
  [InterviewTypes.PHONE]: <PhoneIcon fontSize="small" />,
  [InterviewTypes.VIDEO]: <VideoCallIcon fontSize="small" />,
  [InterviewTypes.ONSITE]: <LocationCityIcon fontSize="small" />,
  [InterviewTypes.TECHNICAL]: <BuildIcon fontSize="small" />,
  [InterviewTypes.BEHAVIORAL]: <PsychologyIcon fontSize="small" />,
  [InterviewTypes.PANEL]: <GroupsIcon fontSize="small" />,
};

const INTERVIEW_TYPE_LABELS: Record<InterviewType, string> = {
  [InterviewTypes.PHONE]: "Phone",
  [InterviewTypes.VIDEO]: "Video",
  [InterviewTypes.ONSITE]: "On-site",
  [InterviewTypes.TECHNICAL]: "Technical",
  [InterviewTypes.BEHAVIORAL]: "Behavioral",
  [InterviewTypes.PANEL]: "Panel",
};

const OUTCOME_COLORS: Record<InterviewOutcome, "warning" | "success" | "error" | "default"> = {
  PENDING: "warning",
  PASSED: "success",
  FAILED: "error",
  WITHDRAWN: "default",
};

export function InterviewCard({ interview, onEdit }: InterviewCardProps) {
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const outcome = interview.outcome ?? "PENDING";

  return (
    <Card sx={{ mb: 1, "&:hover": { boxShadow: 2 } }}>
      <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle2" fontWeight="bold">
              Round {interview.roundNumber}
            </Typography>

            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.5 }}>
              {INTERVIEW_TYPE_ICONS[interview.type]}
              <Typography variant="body2" color="text.secondary">
                {INTERVIEW_TYPE_LABELS[interview.type]}
              </Typography>
            </Box>

            <Typography variant="body2" sx={{ mt: 1 }}>
              {interview.interviewer}
            </Typography>
            {interview.interviewerEmail && (
              <Typography variant="caption" color="text.secondary">
                {interview.interviewerEmail}
              </Typography>
            )}

            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {formatDate(interview.scheduledDate)}
            </Typography>
          </Box>

          {onEdit && (
            <IconButton size="small" onClick={() => onEdit(interview)}>
              <EditIcon fontSize="small" />
            </IconButton>
          )}
        </Box>

        <Chip
          label={outcome}
          color={OUTCOME_COLORS[outcome]}
          size="small"
          sx={{ mt: 1 }}
        />
      </CardContent>
    </Card>
  );
}
