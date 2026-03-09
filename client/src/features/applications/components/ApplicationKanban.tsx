import { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  IconButton,
  Chip,
  Button,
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
import EventIcon from "@mui/icons-material/Event";
import { InterviewModal } from "@/features/interviews/components/InterviewModal";
import {
  useGetInterviewsByApplicationQuery,
} from "@/features/interviews/interviewsApi";
import { QuickActionButtons } from "@/features/applications/components/QuickActionButtons";
import { StageIndicator } from "@/features/applications/components/StageIndicator";
import { EmptyState } from "@/features/applications/components/EmptyState";
import type { Application } from "@/services/applications";

const STAGE_ORDER = ['APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED', 'GHOSTED'] as const;

const STAGE_COLORS: Record<string, string> = {
  APPLIED: '#E3F2FD',
  INTERVIEW: '#FFF3E0',
  OFFER: '#E8F5E9',
  REJECTED: '#FFEBEE',
  GHOSTED: '#F5F5F5',
};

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
  onAdd?: () => void;
}

interface ApplicationCardProps {
  application: Application;
  onDelete: () => void;
  onEdit: () => void;
  onUpdateStage: (id: string, stage: Application["stage"]) => void;
  onAddInterview: (applicationId: string) => void;
}

interface KanbanColumnProps {
  stage: string;
  applications: Application[];
  onDelete: (id: string) => void;
  onEdit: (application: Application) => void;
  onUpdateStage: (id: string, stage: Application["stage"]) => void;
  onAddInterview: (applicationId: string) => void;
}

function ApplicationCard({
  application,
  onDelete,
  onEdit,
  onUpdateStage,
  onAddInterview,
}: ApplicationCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: application.id });

  // Fetch interviews for INTERVIEW stage applications
  const { data: interviews = [] } = useGetInterviewsByApplicationQuery(
    application.id,
    { skip: application.stage !== "INTERVIEW" }
  );

  const interviewCount = interviews.length;
  const hasInterviews = interviewCount > 0;

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: isDragging ? "none" : transition,
    opacity: isDragging ? 0 : 1,
    position: "relative" as const,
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

  const handleAdvance = () => {
    const currentIndex = STAGE_ORDER.indexOf(application.stage as typeof STAGE_ORDER[number]);
    if (currentIndex < STAGE_ORDER.length - 1) {
      onUpdateStage(application.id, STAGE_ORDER[currentIndex + 1]);
    }
  };

  const handleGoBack = () => {
    const currentIndex = STAGE_ORDER.indexOf(application.stage as typeof STAGE_ORDER[number]);
    if (currentIndex > 0) {
      onUpdateStage(application.id, STAGE_ORDER[currentIndex - 1]);
    }
  };

  return (
    <Card
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        sx={{ width: "100%", mb: 1, cursor: "grab", "&:hover": { boxShadow: 3 }, display: "flex" }}
        onClick={onEdit}
      >
        <StageIndicator stage={application.stage} />
        <CardContent sx={{ p: 2, "&:last-child": { pb: 2 }, flex: 1 }}>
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
              onClick={(e: React.MouseEvent) => {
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
          <QuickActionButtons
            stage={application.stage}
            onAdvance={handleAdvance}
            onGoBack={handleGoBack}
          />
          {application.stage === "INTERVIEW" && !hasInterviews && (
            <Button
              size="small"
              startIcon={<EventIcon />}
              onClick={(e: React.MouseEvent) => {
                e.stopPropagation();
                onAddInterview(application.id);
              }}
              sx={{ mt: 1 }}
            >
              Add Interview
            </Button>
          )}
          {hasInterviews && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                mt: 1,
                cursor: "pointer",
                color: "primary.main",
                "&:hover": { textDecoration: "underline" },
              }}
              onClick={(e: React.MouseEvent) => {
                e.stopPropagation();
                onAddInterview(application.id);
              }}
            >
              <EventIcon fontSize="small" sx={{ mr: 0.5 }} />
              <Typography variant="caption" color="primary">
                {interviewCount} interview{interviewCount !== 1 ? "s" : ""}
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
  );
}

function KanbanColumn({
  stage,
  applications,
  onDelete,
  onEdit,
  onUpdateStage,
  onAddInterview,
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
        bgcolor: STAGE_COLORS[stage] || '#F5F5F5',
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
            onUpdateStage={onUpdateStage}
            onAddInterview={onAddInterview}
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
  onAdd,
}: ApplicationKanbanProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [localApplications, setLocalApplications] = useState<Application[] | null>(null);
  const [interviewModalOpen, setInterviewModalOpen] = useState(false);
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);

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

  if (applications.length === 0) {
    return (
      <EmptyState
        title="No applications yet"
        message="Start tracking your job applications by adding your first one."
        actionLabel="Add Application"
        onAction={onAdd}
      />
    );
  }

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
            onUpdateStage={onUpdateStage}
            onAddInterview={(appId: string) => {
              const app = currentApps.find((a) => a.id === appId) || null;
              setSelectedAppId(appId);
              setSelectedApplication(app);
              setInterviewModalOpen(true);
            }}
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
      <InterviewModal
        open={interviewModalOpen}
        onClose={() => setInterviewModalOpen(false)}
        applicationId={selectedAppId || ""}
        applicationStage="INTERVIEW"
        applicationJobTitle={selectedApplication?.job.title}
        applicationCompany={selectedApplication?.job.company}
      />
    </DndContext>
  );
}
