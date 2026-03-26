import { Alert, Box, Button, Paper, Stack, Typography, IconButton } from '@mui/material';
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

import type { ResumeSectionNode } from '@/features/resumes/components/build-resume/types';

interface OrganizeSectionsStepProps {
  sections: ResumeSectionNode[];
  onSectionsChange: (sections: ResumeSectionNode[]) => void;
}

const withReindexedOrder = (sections: ResumeSectionNode[]) =>
  sections.map((section, index) => ({ ...section, order: index }));

interface SortableSectionCardProps {
  section: ResumeSectionNode;
  index: number;
  sections: ResumeSectionNode[];
  onMove: (index: number, direction: -1 | 1) => void;
  onToggleVisibility: (index: number) => void;
  visible: boolean;
}

function SortableSectionCard({ section, index, sections, onMove, onToggleVisibility, visible }: SortableSectionCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: section.type ?? section.title,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <Paper
      ref={setNodeRef}
      style={style}
      sx={{
        p: 1.5,
        opacity: isDragging ? 0.5 : 1,
        boxShadow: isDragging ? 3 : 1,
        borderColor: visible
          ? 'rgba(0, 0, 0, 0.12)'
          : 'divider',
        backgroundColor: visible
          ? 'background.paper'
          : 'action.hover',
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {/* Drag handle — attributes/listeners ONLY on IconButton per D-07 */}
          <IconButton
            size="small"
            {...attributes}
            {...listeners}
            sx={{ cursor: 'grab', mr: 1 }}
            aria-label={`Drag ${section.title} to reorder`}
          >
            <DragIndicatorIcon />
          </IconButton>
          <Box>
            <Typography variant="subtitle1" component="p" sx={{ fontWeight: 600 }}>
              {section.title}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {visible ? 'Visible' : 'Hidden'}
            </Typography>
          </Box>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button size="small" variant="outlined" onClick={() => onMove(index, -1)} disabled={index === 0} aria-label={`Move ${section.title} up`}>Up</Button>
          <Button size="small" variant="outlined" onClick={() => onMove(index, 1)} disabled={index === sections.length - 1} aria-label={`Move ${section.title} down`}>Down</Button>
          <Button size="small" variant="text" onClick={() => onToggleVisibility(index)} aria-label={`${visible ? 'Hide' : 'Show'} ${section.title} section`}>{visible ? 'Hide' : 'Show'}</Button>
        </Stack>
      </Stack>
    </Paper>
  );
}

export default function OrganizeSectionsStep({
  sections,
  onSectionsChange,
}: OrganizeSectionsStepProps) {
  const visibleSectionCount = sections.filter((section) => section.visible !== false).length;

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const emitSections = (nextSections: ResumeSectionNode[]) => {
    onSectionsChange(withReindexedOrder(nextSections));
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sections.length) {
      return;
    }
    const nextSections = [...sections];
    const [moved] = nextSections.splice(index, 1);
    if (!moved) {
      return;
    }
    nextSections.splice(targetIndex, 0, moved);
    emitSections(nextSections);
  };

  const handleToggleVisibility = (index: number) => {
    const section = sections[index];
    if (!section) {
      return;
    }
    const nextVisible = section.visible === false;
    const nextSections = sections.map((item, currentIndex) => {
      if (currentIndex !== index) {
        return item;
      }
      return {
        ...item,
        visible: nextVisible,
      };
    });

    emitSections(nextSections);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = sections.findIndex((s) => (s.type ?? s.title) === active.id);
    const newIndex = sections.findIndex((s) => (s.type ?? s.title) === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      const reordered = arrayMove(sections, oldIndex, newIndex);
      emitSections(reordered);
    }
  };

  return (
    <Box sx={(theme) => ({ color: theme.palette.semantic?.text?.strong ?? theme.palette.text.primary })}>
      <Typography variant="h5" component="h2" sx={{ fontWeight: 800, mb: 1 }}>
        Organize Sections
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Reorder sections and control visibility before moving to review and export.
      </Typography>
      <Alert severity="info" sx={{ mb: 2 }}>
        {visibleSectionCount} visible sections. Hidden sections are excluded from export until you re-enable them.
      </Alert>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={sections.map(s => s.type ?? s.title)} strategy={verticalListSortingStrategy}>
          <Stack spacing={1.5}>
            {sections.map((section, index) => {
              const visible = section.visible !== false;
              return (
                <SortableSectionCard
                  key={`${section.type ?? section.title}-${index}`}
                  section={section}
                  index={index}
                  sections={sections}
                  onMove={handleMove}
                  onToggleVisibility={handleToggleVisibility}
                  visible={visible}
                />
              );
            })}
          </Stack>
        </SortableContext>
      </DndContext>
    </Box>
  );
}
