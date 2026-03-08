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
  useDroppable,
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

interface KanbanColumnProps {
  stage: string;
  applications: Application[];
  onDelete: (id: string) => void;
  onEdit: (application: Application) => void;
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
    transition: isDragging ? "none" : transition,
    opacity: isDragging ? 0 : 1,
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

function KanbanColumn({
  stage,
  applications,
  onDelete,
  onEdit,
}: KanbanColumnProps) {
  const { setNodeRef } = useDroppable({ id: stage });

  const getApplicationsByStage = (stage: string) => {
    return applications.filter((app) => app.stage === stage);
  };

  return (
    <Box
      ref={setNodeRef}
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
  );
}

export function ApplicationKanban({
  applications,
  onUpdateStage,
  onDelete,
  onEdit,
}: ApplicationKanbanProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [localApplications, setLocalApplications] = useState<Application[] | null>(null);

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

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) {
      setActiveId(null);
      return;
    }

    const currentApps = localApplications ?? applications;
    const applicationId = active.id as string;

    // Determine the new stage: check if over.id is a stage name directly,
    // or find the application being dropped over to get its stage
    let newStage: Application["stage"] | null = null;

    if (STAGES.includes(over.id as Application["stage"])) {
      newStage = over.id as Application["stage"];
    } else {
      // Dropped on another card - find that card's stage
      const droppedOnApp = currentApps.find((app) => app.id === over.id);
      if (droppedOnApp) {
        newStage = droppedOnApp.stage;
      }
    }

    if (newStage) {
      // Optimistically update local state immediately
      setLocalApplications((prev) =>
        (prev ?? applications).map((app) =>
          app.id === applicationId ? { ...app, stage: newStage! } : app
        )
      );
      // Then call the API
      onUpdateStage(applicationId, newStage);
    }

    setActiveId(null);
  };

  const currentApps = localApplications ?? applications;
  const activeApplication = activeId
    ? currentApps.find((app) => app.id === activeId)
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
          <KanbanColumn
            key={stage}
            stage={stage}
            applications={currentApps}
            onDelete={onDelete}
            onEdit={onEdit}
          />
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
