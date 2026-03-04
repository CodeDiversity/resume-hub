import { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  IconButton,
  Chip,
  type ChipProps,
} from "@mui/material";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import DeleteIcon from "@mui/icons-material/Delete";
import type { Application } from "@/services/applications";

const STAGES = [
  "APPLIED",
  "INTERVIEW",
  "OFFER",
  "REJECTED",
  "GHOSTED",
] as const;

interface ApplicationKanbanProps {
  applications: Application[];
  onUpdateStage: (id: string, stage: Application["stage"]) => void;
  onDelete: (id: string) => void;
  onEdit: (application: Application) => void;
}

interface ApplicationCardProps {
  application: Application;
  onDelete: () => void;
  onEdit: () => void;
}

function ApplicationCard({
  application,
  onDelete,
  onEdit,
}: ApplicationCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: application.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const getStageColor = (stage: string): ChipProps["color"] => {
    switch (stage) {
      case "APPLIED":
        return "info";
      case "INTERVIEW":
        return "warning";
      case "OFFER":
        return "success";
      case "REJECTED":
        return "error";
      case "GHOSTED":
        return "default";
      default:
        return "default";
    }
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      sx={{ mb: 1, cursor: "grab", "&:hover": { boxShadow: 3 } }}
      onClick={onEdit}
    >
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
              {application.job.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {application.job.company}
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              display="block"
            >
              {new Date(application.appliedDate).toLocaleDateString()}
            </Typography>
            {application.notes && (
              <Typography
                variant="body2"
                sx={{
                  mt: 1,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                }}
              >
                {application.notes}
              </Typography>
            )}
          </Box>
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Box>
        <Chip
          label={application.stage}
          color={getStageColor(application.stage)}
          size="small"
          sx={{ mt: 1 }}
        />
      </CardContent>
    </Card>
  );
}

export function ApplicationKanban({
  applications,
  onUpdateStage,
  onDelete,
  onEdit,
}: ApplicationKanbanProps) {
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const getApplicationsByStage = (stage: string) => {
    return applications.filter((app) => app.stage === stage);
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) {
      setActiveId(null);
      return;
    }

    const applicationId = active.id as string;
    const newStage = over.id as Application["stage"];

    if (STAGES.includes(newStage)) {
      onUpdateStage(applicationId, newStage);
    }

    setActiveId(null);
  };

  const activeApplication = activeId
    ? applications.find((app) => app.id === activeId)
    : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <Box
        sx={{
          display: "flex",
          gap: 2,
          overflowX: "auto",
          pb: 2,
        }}
      >
        {STAGES.map((stage) => (
          <Box
            key={stage}
            sx={{
              minWidth: 280,
              flex: "1 0 auto",
              bgcolor: "#f5f5f5",
              borderRadius: 2,
              p: 1,
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 1,
              }}
            >
              <Typography variant="subtitle2" fontWeight="bold">
                {stage.charAt(0) + stage.slice(1).toLowerCase()}
              </Typography>
              <Chip
                label={getApplicationsByStage(stage).length}
                size="small"
                variant="outlined"
              />
            </Box>
            <SortableContext
              items={getApplicationsByStage(stage).map((app) => app.id)}
              strategy={verticalListSortingStrategy}
            >
              {getApplicationsByStage(stage).map((app) => (
                <ApplicationCard
                  key={app.id}
                  application={app}
                  onDelete={() => onDelete(app.id)}
                  onEdit={() => onEdit(app)}
                />
              ))}
            </SortableContext>
          </Box>
        ))}
      </Box>
      <DragOverlay>
        {activeApplication && (
          <Card sx={{ width: 260, boxShadow: 4 }}>
            <CardContent>
              <Typography variant="subtitle2" fontWeight="bold">
                {activeApplication.job.title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {activeApplication.job.company}
              </Typography>
            </CardContent>
          </Card>
        )}
      </DragOverlay>
    </DndContext>
  );
}
