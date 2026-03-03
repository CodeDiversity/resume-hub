import { useState } from "react";
import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  Collapse,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import type { WorkHistory } from "../../../services/workHistory";

interface WorkHistoryCardProps {
  workHistory: WorkHistory;
  onEdit: (workHistory: WorkHistory) => void;
  onDelete: (id: string) => void;
}

function formatDate(dateString: string | null): string {
  if (!dateString) return "Present";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

function formatDateRange(startDate: string, endDate: string | null): string {
  return `${formatDate(startDate)} - ${formatDate(endDate)}`;
}

export default function WorkHistoryCard({
  workHistory,
  onEdit,
  onDelete,
}: WorkHistoryCardProps) {
  const [expanded, setExpanded] = useState(false);

  const handleExpandClick = () => {
    setExpanded(!expanded);
  };

  return (
    <Card
      sx={{
        boxShadow: 2,
        borderRadius: 2,
        mb: 2,
      }}
    >
      <CardContent sx={{ pb: expanded ? 1 : "16px !important" }}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="flex-start"
        >
          <Box flex={1} onClick={handleExpandClick} sx={{ cursor: "pointer" }}>
            <Typography variant="h6" component="div">
              {workHistory.title}
            </Typography>
            <Typography variant="body1" color="primary" gutterBottom>
              {workHistory.company}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {formatDateRange(workHistory.startDate, workHistory.endDate)}
            </Typography>
            {workHistory.location && (
              <Box display="flex" alignItems="center" mt={1}>
                <LocationOnIcon
                  sx={{ fontSize: 16, mr: 0.5, color: "text.secondary" }}
                />
                <Typography variant="body2" color="text.secondary">
                  {workHistory.location}
                </Typography>
              </Box>
            )}
          </Box>
          <Box>
            <IconButton onClick={() => onEdit(workHistory)} size="small">
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton
              onClick={() => onDelete(workHistory.id)}
              size="small"
              color="error"
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
            <IconButton onClick={handleExpandClick} size="small">
              <ExpandMoreIcon
                sx={{
                  transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
                  transition: "transform 200ms",
                }}
              />
            </IconButton>
          </Box>
        </Box>

        <Collapse in={expanded} timeout="auto" unmountOnExit>
          <Box mt={2}>
            {workHistory.description && (
              <Typography variant="body2" sx={{ mb: 2 }}>
                {workHistory.description}
              </Typography>
            )}
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
}
