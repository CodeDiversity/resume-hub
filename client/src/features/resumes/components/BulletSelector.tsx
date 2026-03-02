import { useState, useEffect, useMemo } from "react";
import {
  Box,
  Typography,
  Paper,
  Checkbox,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
} from "@mui/material";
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
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import StarIcon from "@mui/icons-material/Star";
import type { Bullet } from "../../../services/bullets";
import { useGetJobsQuery } from "../../../features/jobs/jobsApi";
import {
  extractKeywords,
  scoreBulletByKeywords,
} from "../../../utils/keywordMatcher";

interface SortableBulletItemProps {
  bullet: Bullet;
  isSelected: boolean;
  onToggle: (id: string) => void;
  score?: { count: number; percentage: number };
}

function SortableBulletItem({
  bullet,
  isSelected,
  onToggle,
  score,
}: SortableBulletItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: bullet.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const isRecommended = score && score.count > 0;

  return (
    <ListItem
      ref={setNodeRef}
      style={style}
      sx={{
        borderBottom: "1px solid",
        borderColor: "divider",
        bgcolor: isSelected
          ? "action.selected"
          : isRecommended
            ? "action.hover"
            : "background.paper",
      }}
    >
      <ListItemIcon>
        <Checkbox
          edge="start"
          checked={isSelected}
          onChange={() => onToggle(bullet.id)}
        />
      </ListItemIcon>
      <ListItemText
        primary={
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              flexWrap: "wrap",
            }}
          >
            <Typography
              component="div"
              variant="body2"
              sx={{ whiteSpace: "pre-wrap", flex: 1 }}
            >
              {bullet.text}
            </Typography>
            {score && score.count > 0 && (
              <Chip
                icon={<StarIcon sx={{ fontSize: 14 }} />}
                label={`${score.percentage}%`}
                size="small"
                color="primary"
                variant="outlined"
                sx={{ height: 22, fontSize: "0.7rem" }}
              />
            )}
          </Box>
        }
        primaryTypographyProps={{
          component: "div",
          variant: "body2",
          sx: { whiteSpace: "pre-wrap" },
        }}
      />
      <ListItemSecondaryAction>
        <IconButton
          edge="end"
          {...attributes}
          {...listeners}
          sx={{ cursor: "grab" }}
        >
          <DragIndicatorIcon />
        </IconButton>
      </ListItemSecondaryAction>
    </ListItem>
  );
}

interface BulletSelectorProps {
  bullets: Bullet[];
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
  jobId?: string;
}

export default function BulletSelector({
  bullets,
  selectedIds,
  onSelectionChange,
  jobId,
}: BulletSelectorProps) {
  const [localSelected, setLocalSelected] = useState<string[]>(selectedIds);
  const { data: jobs = [] } = useGetJobsQuery();

  // Get job keywords when jobId is provided
  const jobKeywords = useMemo(() => {
    if (!jobId) return [];
    const job = jobs.find((j) => j.id === jobId);
    if (!job?.jobDescription) return [];
    return extractKeywords(job.jobDescription);
  }, [jobId, jobs]);

  // Score bullets by job relevance
  const scoredBullets = useMemo(() => {
    if (!jobKeywords.length)
      return new Map<string, { count: number; percentage: number }>();
    const scores = new Map<string, { count: number; percentage: number }>();
    bullets.forEach((bullet) => {
      scores.set(bullet.id, scoreBulletByKeywords(bullet.text, jobKeywords));
    });
    return scores;
  }, [bullets, jobKeywords]);

  useEffect(() => {
    setLocalSelected(selectedIds);
  }, [selectedIds]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleToggle = (id: string) => {
    const newSelected = localSelected.includes(id)
      ? localSelected.filter((bid) => bid !== id)
      : [...localSelected, id];
    setLocalSelected(newSelected);
    onSelectionChange(newSelected);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = localSelected.indexOf(active.id as string);
      const newIndex = localSelected.indexOf(over.id as string);
      const newSelected = arrayMove(localSelected, oldIndex, newIndex);
      setLocalSelected(newSelected);
      onSelectionChange(newSelected);
    }
  };

  // Sort bullets by relevance score when job is selected
  const sortedBullets = useMemo(() => {
    if (!jobKeywords.length) return bullets;
    return [...bullets].sort((a, b) => {
      const scoreA = scoredBullets.get(a.id)?.count || 0;
      const scoreB = scoredBullets.get(b.id)?.count || 0;
      return scoreB - scoreA;
    });
  }, [bullets, jobKeywords, scoredBullets]);

  // Split into selected and unselected, keeping sorted order
  const selectedBullets = sortedBullets.filter((b) =>
    localSelected.includes(b.id),
  );
  const unselectedBullets = sortedBullets.filter(
    (b) => !localSelected.includes(b.id),
  );

  // Get recommended bullets (score > 0)
  const recommendedBullets = unselectedBullets.filter(
    (b) => (scoredBullets.get(b.id)?.count || 0) > 0,
  );
  const otherBullets = unselectedBullets.filter(
    (b) => (scoredBullets.get(b.id)?.count || 0) === 0,
  );

  return (
    <Paper
      variant="outlined"
      sx={{ height: "100%", display: "flex", flexDirection: "column" }}
    >
      <Box sx={{ p: 2, borderBottom: "1px solid", borderColor: "divider" }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Select Bullets
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {localSelected.length} selected - drag to reorder
          {jobKeywords.length > 0 &&
            ` - ${recommendedBullets.length} recommended for job`}
        </Typography>
      </Box>

      <Box sx={{ flex: 1, overflow: "auto", p: 1 }}>
        {selectedBullets.length > 0 && (
          <Box sx={{ mb: 2 }}>
            <Typography
              variant="subtitle2"
              color="primary"
              sx={{ px: 1, mb: 1 }}
            >
              Selected (drag to reorder)
            </Typography>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={selectedBullets.map((b) => b.id)}
                strategy={verticalListSortingStrategy}
              >
                <List dense disablePadding>
                  {selectedBullets.map((bullet) => (
                    <SortableBulletItem
                      key={bullet.id}
                      bullet={bullet}
                      isSelected={true}
                      onToggle={handleToggle}
                      score={scoredBullets.get(bullet.id)}
                    />
                  ))}
                </List>
              </SortableContext>
            </DndContext>
          </Box>
        )}

        {recommendedBullets.length > 0 && (
          <Box sx={{ mb: 2 }}>
            <Typography
              variant="subtitle2"
              color="primary"
              sx={{ px: 1, mb: 1 }}
            >
              <StarIcon
                sx={{ fontSize: 16, mr: 0.5, verticalAlign: "middle" }}
              />
              Recommended for Job
            </Typography>
            <List dense disablePadding>
              {recommendedBullets.map((bullet) => (
                <SortableBulletItem
                  key={bullet.id}
                  bullet={bullet}
                  isSelected={false}
                  onToggle={handleToggle}
                  score={scoredBullets.get(bullet.id)}
                />
              ))}
            </List>
          </Box>
        )}

        {otherBullets.length > 0 && (
          <Box>
            <Typography
              variant="subtitle2"
              color="text.secondary"
              sx={{ px: 1, mb: 1 }}
            >
              Available Bullets
            </Typography>
            <List dense disablePadding>
              {otherBullets.map((bullet) => (
                <SortableBulletItem
                  key={bullet.id}
                  bullet={bullet}
                  isSelected={false}
                  onToggle={handleToggle}
                />
              ))}
            </List>
          </Box>
        )}

        {bullets.length === 0 && (
          <Box sx={{ p: 3, textAlign: "center" }}>
            <Typography color="text.secondary">
              No bullets in your library. Add bullets first.
            </Typography>
          </Box>
        )}
      </Box>
    </Paper>
  );
}
