import React from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
  Alert,
} from "@mui/material";
import {
  AddCircleOutline as AddIcon,
  EditNote as CreateIcon,
  CheckCircleOutline as DoneIcon,
  LightbulbOutlined as LightbulbIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { SuggestionCategory, ActionType } from "@/features/jobs/jobsApi";
import type { Suggestion } from "@/features/jobs/jobsApi";

interface EnhancedSuggestionItemProps {
  suggestion: Suggestion;
  jobId: string;
  resumeId?: string;
}

const getPriorityBadge = (score?: number) => {
  if (score === undefined || score === null) return null;

  let label: string;
  let color: "error" | "warning" | "default" = "default";

  if (score >= 70) {
    label = "High";
    color = "error";
  } else if (score >= 40) {
    label = "Medium";
    color = "warning";
  } else {
    label = "Low";
  }

  return <Chip label={label} color={color} size="small" sx={{ fontWeight: "bold" }} />;
};

const getIcon = (action?: ActionType) => {
  switch (action) {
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

const getButtonText = (action?: ActionType, category?: string) => {
  switch (action) {
    case ActionType.ADD_TO_RESUME:
      return "Add to Resume";
    case ActionType.CREATE_CONTENT:
      return category === "SOFT" ? "Create Skill" : "Create Bullet";
    case ActionType.UPDATE_SKILLS:
      return "Update Skills";
    default:
      return "Take Action";
  }
};

export const EnhancedSuggestionItem: React.FC<EnhancedSuggestionItemProps> = ({
  suggestion,
  jobId,
  resumeId,
}) => {
  const navigate = useNavigate();

  const handleAction = () => {
    const baseUrl = "/resumes/build";
    const params = new URLSearchParams();
    params.append("job", jobId);
    if (resumeId) params.append("resume", resumeId);

    if (suggestion.action === ActionType.ADD_TO_RESUME) {
      if (suggestion.metadata?.bulletId) {
        params.append("autoAdd", suggestion.metadata.bulletId);
        params.append("type", "bullet");
      } else if (suggestion.metadata?.skillId) {
        params.append("autoAdd", suggestion.metadata.skillId);
        params.append("type", "skill");
      }
    } else if (suggestion.action === ActionType.CREATE_CONTENT) {
      const keyword = suggestion.metadata?.keyword;
      const category = suggestion.metadata?.category;
      if (keyword) {
        params.append("autoCreate", category === "SOFT" ? "skill" : "bullet");
        params.append("keyword", keyword);
      }
    }

    navigate(`${baseUrl}?${params.toString()}`);
  };

  const priorityBadge = getPriorityBadge(suggestion.priorityScore);
  const isContentGap = suggestion.category === SuggestionCategory.CONTENT_GAP;

  return (
    <Card
      variant="outlined"
      sx={{
        mb: 2,
        borderLeft: "4px solid",
        borderColor: isContentGap ? "warning.main" : "primary.main",
      }}
    >
      <CardContent sx={{ py: 1.5, "&:last-child": { pb: 1.5 } }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, flex: 1 }}>
            <Box sx={{ mt: 0.5 }}>{getIcon(suggestion.action)}</Box>
            <Box sx={{ flex: 1 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: "bold" }}>
                  {suggestion.title}
                </Typography>
                {priorityBadge}
              </Box>
              <Typography variant="body2" color="text.secondary">
                {suggestion.description}
              </Typography>
              {suggestion.rationale && (
                <Alert
                  severity="info"
                  icon={false}
                  sx={{
                    mt: 1,
                    py: 0,
                    px: 1,
                    minHeight: "auto",
                    "& .MuiAlert-message": { p: 0 },
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: "bold" }}>
                    Why this matters:
                  </Typography>{" "}
                  <Typography variant="caption">{suggestion.rationale}</Typography>
                </Alert>
              )}
            </Box>
          </Box>
          <Button
            size="small"
            variant="text"
            sx={{ whiteSpace: "nowrap" }}
            onClick={handleAction}
          >
            {getButtonText(suggestion.action, suggestion.metadata?.category as string | undefined)}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};
