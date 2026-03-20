import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Box,
  Typography,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Checkbox,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Chip,
  Button,
  CircularProgress,
  IconButton,
  Tooltip,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import WorkHistoryIcon from "@mui/icons-material/WorkHistory";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import AutoFixHighIcon from "@mui/icons-material/AutoFixHigh";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  type WorkHistoryWithBullets,
  type Bullet,
} from "@/services/workHistory";
import { useAiEnabled } from "@/features/feature-flags";

interface WorkHistorySelectorProps {
  selectedBulletIds: string[];
  onSelectionChange: (ids: string[]) => void;
  sectionVisible?: boolean;
  highlightedBulletId?: string | null;
  expandedWorkHistoryId?: string | null;
  highlightDurationMs?: number;
  onAiRewrite?: (bulletId: string, originalText: string) => void;
  bulletOverrides?: import("@/features/resumes/components/build-resume/types").BulletOverrideMap;
  workHistory?: WorkHistoryWithBullets[];
  onWorkHistoryChange?: (wh: WorkHistoryWithBullets[]) => void;
}

function formatDateRange(startDate: string, endDate: string | null): string {
  const start = new Date(startDate);
  const startStr = start.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
  if (!endDate) {
    return `${startStr} - Present`;
  }
  const end = new Date(endDate);
  const endStr = end.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
  return `${startStr} - ${endStr}`;
}

function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + "...";
}

// Sortable job accordion wrapper component
interface SortableJobAccordionProps {
  job: WorkHistoryWithBullets;
  expanded: boolean;
  onExpandedChange: (isExpanded: boolean) => void;
  isSelected: boolean;
  isPartial: boolean;
  bulletCount: number;
  onJobToggle: () => void;
  onBulletToggle: (bulletId: string) => void;
  selectedBulletIds: string[];
  activeHighlightedBulletId: string | null;
  prefersReducedMotion: boolean;
  isHidden?: boolean;
  hiddenHintId: string;
  onToggleVisibility: (e: React.MouseEvent) => void;
  onAiRewrite?: (bulletId: string, originalText: string) => void;
  bulletOverrides?: import("@/features/resumes/components/build-resume/types").BulletOverrideMap;
  aiEnabled?: boolean;
}

function SortableJobAccordion({
  job,
  expanded,
  onExpandedChange,
  isSelected,
  isPartial,
  bulletCount,
  onJobToggle,
  onBulletToggle,
  selectedBulletIds,
  activeHighlightedBulletId,
  prefersReducedMotion,
  isHidden = false,
  hiddenHintId,
  onToggleVisibility,
  onAiRewrite,
  bulletOverrides = {},
  aiEnabled = true,
}: SortableJobAccordionProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: job.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : isHidden ? 0.5 : 1,
  };

  return (
    <Accordion
      ref={setNodeRef}
      expanded={expanded}
      onChange={(_, isExpanded) => onExpandedChange(isExpanded)}
      style={style}
      disableGutters
      sx={{
        mb: 0.5,
        "&.MuiAccordion-root": { "&:before": { display: "none" } },
      }}
    >
      <AccordionSummary
        className="work-history-selector-job-row"
        expandIcon={<ExpandMoreIcon />}
        sx={(theme) => ({
          "& .MuiAccordionSummary-content": {
            display: "flex",
            alignItems: "center",
            gap: 1,
            my: 0.5,
          },
          ...(!isHidden && {
            "&:hover": {
              backgroundColor:
                theme.palette.semantic?.action?.hover ??
                theme.palette.action.hover,
            },
          }),
          "&:focus-visible": {
            outline: `3px solid ${theme.palette.semantic?.action?.focusRing ?? theme.palette.primary.main}`,
            outlineOffset: 2,
          },
        })}
      >
        {/* Drag handle */}
        <IconButton
          component="span"
          size="small"
          {...attributes}
          {...listeners}
          sx={{ cursor: "grab", mr: 0.5, p: 0.5 }}
          onClick={(e) => e.stopPropagation()}
        >
          <DragIndicatorIcon />
        </IconButton>
        <Checkbox
          checked={isSelected}
          indeterminate={isPartial}
          disabled={isHidden}
          aria-describedby={isHidden ? hiddenHintId : undefined}
          inputProps={{
            "aria-describedby": isHidden ? hiddenHintId : undefined,
            "aria-disabled": isHidden ? "true" : undefined,
            className: "work-history-selector-checkbox",
          }}
          onClick={(e) => {
            e.stopPropagation();
            onJobToggle();
          }}
          size="small"
          sx={{ py: 0, my: 0, "& .MuiCheckbox-root": { p: 0 } }}
        />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="subtitle2"
            noWrap
            sx={{ textDecoration: isHidden ? "line-through" : "none" }}
          >
            {job.title}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            noWrap
            sx={{ textDecoration: isHidden ? "line-through" : "none" }}
          >
            {job.company}
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ textDecoration: isHidden ? "line-through" : "none" }}
          >
            {formatDateRange(job.startDate, job.endDate)}
          </Typography>
        </Box>
        <Chip
          label={`${bulletCount} bullets`}
          size="small"
          variant="outlined"
          sx={{ ml: 1, flexShrink: 0 }}
        />
        {/* Visibility toggle */}
        <IconButton
          component="span"
          size="small"
          onClick={onToggleVisibility}
          sx={{ ml: 0.5, p: 0.5 }}
          aria-label={`${isHidden ? "Show" : "Hide"} ${job.company} ${job.title}`}
        >
          {isHidden ? <VisibilityOffIcon /> : <VisibilityIcon />}
        </IconButton>
      </AccordionSummary>
      <AccordionDetails sx={{ pt: 0, pl: 6, pr: 1 }}>
        {bulletCount === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ pl: 6 }}>
            No bullets linked to this job. Link bullets in Work History.
          </Typography>
        ) : (
          <List dense disablePadding sx={{ pl: 0 }}>
            {job.bullets?.map((bullet: Bullet) => {
              const isSelected = selectedBulletIds.includes(bullet.id);
              const isHighlighted = activeHighlightedBulletId === bullet.id;
              const override = bulletOverrides[bullet.id];
              const isDraft = !!override;
              const isSavedGlobally = bullet.isAiOptimized && !isDraft;
              const displayText = override ? override.rewrittenText : bullet.text;
              
              return (
                <ListItem
                  className={
                    isHighlighted ? "work-history-selector-bullet-highlight" : undefined
                  }
                  key={bullet.id}
                  sx={(theme) => ({
                    display: "flex",
                    alignItems: "center",
                    px: 0,
                    py: 0.5,
                    pl: 0.5,
                    bgcolor: isHidden
                      ? (theme.palette.semantic?.action?.disabledFill ??
                        theme.palette.action.disabledBackground)
                      : isSelected
                        ? (theme.palette.semantic?.action?.selected ??
                          theme.palette.action.selected)
                        : "inherit",
                    borderRadius: 1,
                    border: "1px solid",
                    borderColor: isHidden
                      ? (theme.palette.semantic?.action?.disabledFill ??
                        theme.palette.action.disabledBackground)
                      : isHighlighted
                        ? (theme.palette.semantic?.action?.focusRing ??
                          theme.palette.warning.main)
                      : override
                        ? (theme.palette.semantic?.action?.focusRing ??
                          theme.palette.warning.light)
                      : isSelected
                        ? (theme.palette.semantic?.action?.primary ??
                          theme.palette.primary.main)
                        : "transparent",
                    boxShadow: isHighlighted
                      ? `0 0 0 2px ${theme.palette.semantic?.action?.focusRing ?? theme.palette.warning.main}`
                      : override
                        ? `0 0 0 1px ${theme.palette.warning.light}`
                        : "none",
                    transition: prefersReducedMotion ? "none" : "box-shadow 180ms ease",
                    "&:hover": !isHidden
                      ? {
                          bgcolor: isSelected
                            ? (theme.palette.semantic?.action?.selected ??
                              theme.palette.action.selected)
                            : (theme.palette.semantic?.action?.hover ??
                              theme.palette.action.hover),
                        }
                      : undefined,
                    "&:focus-within": {
                      outline: `2px solid ${theme.palette.semantic?.action?.focusRing ?? theme.palette.primary.main}`,
                      outlineOffset: 1,
                    },
                  })}
                >
                  <Checkbox
                    edge="start"
                    checked={isSelected}
                    disabled={isHidden}
                    aria-describedby={isHidden ? hiddenHintId : undefined}
                    inputProps={{
                      "aria-describedby": isHidden ? hiddenHintId : undefined,
                      "aria-disabled": isHidden ? "true" : undefined,
                      className: "work-history-selector-checkbox",
                    }}
                    onChange={() => onBulletToggle(bullet.id)}
                    onClick={(e) => e.stopPropagation()}
                    onPointerDown={(e) => e.stopPropagation()}
                    size="small"
                    sx={{ py: 0, my: 0, ml: 0.75 }}
                  />
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                        <Typography component="div" variant="body2" sx={{ flex: 1, wordBreak: 'break-word' }}>
                          {truncateText(displayText, 500)}
                        </Typography>
                        {aiEnabled && isDraft && (
                          <Chip
                            label="Draft"
                            size="small"
                            color="info"
                            variant="outlined"
                            sx={{ height: 16, fontSize: '0.65rem' }}
                          />
                        )}
                        {aiEnabled && isSavedGlobally && (
                          <Chip
                            label="Saved globally"
                            size="small"
                            color="success"
                            variant="outlined"
                            sx={{ height: 16, fontSize: '0.65rem' }}
                          />
                        )}
                      </Box>
                    }
                    primaryTypographyProps={{ component: "div" }}
                    sx={{ my: 0, pl: 0.5, pr: 6 }}
                  />
                  {aiEnabled && onAiRewrite && (
                    <ListItemSecondaryAction>
                      <Tooltip title={override ? "Edit AI Rewrite" : "AI Rewrite"}>
                        <IconButton
                          edge="end"
                          size="small"
                          onClick={() => onAiRewrite(bullet.id, displayText)}
                          aria-label="AI Rewrite"
                          sx={{ mr: 1 }}
                        >
                          <AutoFixHighIcon fontSize="small" color={override ? "warning" : "inherit"} />
                        </IconButton>
                      </Tooltip>
                    </ListItemSecondaryAction>
                  )}
                </ListItem>
              );
            })}
          </List>
        )}
        {isHidden && (
          <Typography
            id={hiddenHintId}
            variant="caption"
            color="text.secondary"
            sx={{ pl: 0.5 }}
          >
            Show this role to edit selected bullets.
          </Typography>
        )}
      </AccordionDetails>
    </Accordion>
  );
}

export default function WorkHistorySelector({
  selectedBulletIds,
  onSelectionChange,
  sectionVisible = true,
  highlightedBulletId = null,
  expandedWorkHistoryId = null,
  highlightDurationMs = 3000,
  onAiRewrite,
  bulletOverrides = {},
  workHistory: externalWorkHistory = [],
  onWorkHistoryChange,
}: WorkHistorySelectorProps) {
  const aiEnabled = useAiEnabled();
  const [orderedWorkHistoryIds, setOrderedWorkHistoryIds] = useState<string[]>([]);
  const [loading] = useState(false);
  const [error] = useState<string | null>(null);
  const [jobVisibility, setJobVisibility] = useState<Record<string, boolean>>(
    {},
  );
  const [userExpandedJobId, setUserExpandedJobId] = useState<string | null>(null);
  const [clearedHighlightedBulletId, setClearedHighlightedBulletId] = useState<
    string | null
  >(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) {
      return false;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  const orderedWorkHistory = useMemo(() => {
    if (externalWorkHistory.length === 0) {
      return [];
    }

    if (orderedWorkHistoryIds.length === 0) {
      return externalWorkHistory;
    }

    const workHistoryById = new Map(externalWorkHistory.map((job) => [job.id, job]));
    const orderedJobs = orderedWorkHistoryIds
      .map((jobId) => workHistoryById.get(jobId))
      .filter((job): job is WorkHistoryWithBullets => !!job);
    const knownIds = new Set(orderedJobs.map((job) => job.id));
    const newJobs = externalWorkHistory.filter((job) => !knownIds.has(job.id));

    return [...orderedJobs, ...newJobs];
  }, [externalWorkHistory, orderedWorkHistoryIds]);

  const expandedJobId = expandedWorkHistoryId ?? userExpandedJobId;
  const activeHighlightedBulletId =
    highlightedBulletId && highlightedBulletId !== clearedHighlightedBulletId
      ? highlightedBulletId
      : null;

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) {
      return;
    }
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  useEffect(() => {
    if (!highlightedBulletId) {
      return;
    }
    const timer = window.setTimeout(() => {
      setClearedHighlightedBulletId(highlightedBulletId);
    }, highlightDurationMs);
    return () => {
      window.clearTimeout(timer);
    };
  }, [highlightDurationMs, highlightedBulletId]);

  // Handle visibility toggle for individual job
  const handleToggleVisibility = (jobId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const targetJob = orderedWorkHistory.find((job) => job.id === jobId);
    const targetBulletIds =
      targetJob?.bullets?.map((bullet) => bullet.id) ?? [];
    const isCurrentlyVisible = jobVisibility[jobId] !== false;

    if (isCurrentlyVisible && targetBulletIds.length > 0) {
      const nextSelectedIds = selectedBulletIds.filter(
        (id) => !targetBulletIds.includes(id),
      );
      if (nextSelectedIds.length !== selectedBulletIds.length) {
        onSelectionChange(nextSelectedIds);
      }
    }

    setJobVisibility((prev) => ({
      ...prev,
      [jobId]: prev[jobId] === false,
    }));
  };

  // Configure DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  // Handle drag end - reorder items
  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (over && active.id !== over.id) {
        const oldIndex = orderedWorkHistory.findIndex(
          (j) => j.id === active.id,
        );
        const newIndex = orderedWorkHistory.findIndex((j) => j.id === over.id);
        if (oldIndex !== -1 && newIndex !== -1) {
          const next = arrayMove(orderedWorkHistory, oldIndex, newIndex);
          setOrderedWorkHistoryIds(next.map((job) => job.id));
          onWorkHistoryChange?.(next);
        }
      }
    },
    [orderedWorkHistory, onWorkHistoryChange],
  );

  // Return null if section is not visible
  if (!sectionVisible) {
    return null;
  }

  // Get all bullet IDs from a specific job
  const getJobBulletIds = (job: WorkHistoryWithBullets): string[] => {
    return job.bullets?.map((b) => b.id) || [];
  };

  // Check if job is visible (not hidden by user)
  const isJobVisible = (job: WorkHistoryWithBullets): boolean => {
    return jobVisibility[job.id] !== false;
  };

  // Check if all bullets for a job are selected
  const isJobFullySelected = (job: WorkHistoryWithBullets): boolean => {
    // Hidden jobs are excluded from selection
    if (!isJobVisible(job)) return false;
    const jobBulletIds = getJobBulletIds(job);
    if (jobBulletIds.length === 0) return false;
    return jobBulletIds.every((id) => selectedBulletIds.includes(id));
  };

  // Check if some bullets for a job are selected (indeterminate state)
  const isJobPartiallySelected = (job: WorkHistoryWithBullets): boolean => {
    // Hidden jobs are excluded from selection
    if (!isJobVisible(job)) return false;
    const jobBulletIds = getJobBulletIds(job);
    if (jobBulletIds.length === 0) return false;
    const selectedCount = jobBulletIds.filter((id) =>
      selectedBulletIds.includes(id),
    ).length;
    return selectedCount > 0 && selectedCount < jobBulletIds.length;
  };

  // Handle job-level checkbox toggle
  const handleJobToggle = (job: WorkHistoryWithBullets) => {
    // Skip toggle for hidden jobs
    if (!isJobVisible(job)) return;

    const jobBulletIds = getJobBulletIds(job);
    if (jobBulletIds.length === 0) return;

    const allSelected = isJobFullySelected(job);
    let newSelectedIds: string[];

    if (allSelected) {
      // Deselect all bullets for this job
      newSelectedIds = selectedBulletIds.filter(
        (id) => !jobBulletIds.includes(id),
      );
    } else {
      // Select all bullets for this job (merge with existing selection)
      const existingIds = new Set(selectedBulletIds);
      jobBulletIds.forEach((id) => existingIds.add(id));
      newSelectedIds = Array.from(existingIds);
    }

    onSelectionChange(newSelectedIds);
  };

  // Handle individual bullet toggle
  const handleBulletToggle = (bulletId: string) => {
    let newSelectedIds: string[];
    if (selectedBulletIds.includes(bulletId)) {
      newSelectedIds = selectedBulletIds.filter((id) => id !== bulletId);
    } else {
      newSelectedIds = [...selectedBulletIds, bulletId];
    }
    onSelectionChange(newSelectedIds);
  };

  // Get total selected bullets from work history
  const totalSelectedWHBullets = orderedWorkHistory.reduce((count, job) => {
    const jobBullets = getJobBulletIds(job);
    return (
      count + jobBullets.filter((id) => selectedBulletIds.includes(id)).length
    );
  }, 0);

  if (loading) {
    return (
      <Paper
        variant="outlined"
        sx={{
          p: 2,
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CircularProgress size={24} />
      </Paper>
    );
  }

  if (error) {
    return (
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography color="error">{error}</Typography>
      </Paper>
    );
  }

  return (
    <Paper
      variant="outlined"
      sx={{ height: "100%", display: "flex", flexDirection: "column" }}
    >
      <Box sx={{ p: 1.5, borderBottom: "1px solid", borderColor: "divider" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
          <WorkHistoryIcon color="primary" />
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Work History
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary">
          {totalSelectedWHBullets} bullets selected from{" "}
          {orderedWorkHistory.length} job(s)
        </Typography>
      </Box>

      <Box sx={{ flex: 1, overflow: "auto", p: 0.5 }}>
        {orderedWorkHistory.length === 0 ? (
          <Box sx={{ p: 3, textAlign: "center" }}>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              No work history entries yet.
            </Typography>
            <Button variant="outlined" href="/work-history" size="small">
              Add Work History
            </Button>
          </Box>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={orderedWorkHistory.map((j) => j.id)}
              strategy={verticalListSortingStrategy}
            >
              {orderedWorkHistory.map((job) => {
                const allSelected = isJobFullySelected(job);
                const someSelected = isJobPartiallySelected(job);
                const bulletCount = job.bullets?.length || 0;
                const isHidden = jobVisibility[job.id] === false;
                const hiddenHintId = `work-history-hidden-${job.id}-hint`;

                return (
                  <SortableJobAccordion
                    key={job.id}
                    job={job}
                    expanded={expandedJobId === job.id}
                    onExpandedChange={(isExpanded) =>
                      setUserExpandedJobId(isExpanded ? job.id : null)
                    }
                    isSelected={allSelected}
                    isPartial={someSelected}
                    bulletCount={bulletCount}
                    onJobToggle={() => handleJobToggle(job)}
                    onBulletToggle={handleBulletToggle}
                    selectedBulletIds={selectedBulletIds}
                    activeHighlightedBulletId={activeHighlightedBulletId}
                    prefersReducedMotion={prefersReducedMotion}
                    isHidden={isHidden}
                    hiddenHintId={hiddenHintId}
                    onToggleVisibility={(e) =>
                      handleToggleVisibility(job.id, e)
                    }
                    onAiRewrite={onAiRewrite}
                    bulletOverrides={bulletOverrides}
                    aiEnabled={aiEnabled}
                  />
                );
              })}
            </SortableContext>
          </DndContext>
        )}
      </Box>
    </Paper>
  );
}
