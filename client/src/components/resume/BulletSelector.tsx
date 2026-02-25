import { useState, useEffect } from 'react';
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
} from '@mui/material';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import type { Bullet } from '../../services/bullets';

interface SortableBulletItemProps {
  bullet: Bullet;
  isSelected: boolean;
  onToggle: (id: string) => void;
}

function SortableBulletItem({ bullet, isSelected, onToggle }: SortableBulletItemProps) {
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

  return (
    <ListItem
      ref={setNodeRef}
      style={style}
      sx={{
        borderBottom: '1px solid',
        borderColor: 'divider',
        bgcolor: isSelected ? 'action.selected' : 'background.paper',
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
        primary={bullet.text}
        primaryTypographyProps={{
          variant: 'body2',
          sx: { whiteSpace: 'pre-wrap' },
        }}
      />
      <ListItemSecondaryAction>
        <IconButton
          edge="end"
          {...attributes}
          {...listeners}
          sx={{ cursor: 'grab' }}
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
}

export default function BulletSelector({
  bullets,
  selectedIds,
  onSelectionChange,
}: BulletSelectorProps) {
  const [localSelected, setLocalSelected] = useState<string[]>(selectedIds);

  useEffect(() => {
    setLocalSelected(selectedIds);
  }, [selectedIds]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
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

  // Only show selected bullets in sortable list
  const selectedBullets = bullets.filter((b) => localSelected.includes(b.id));
  const unselectedBullets = bullets.filter((b) => !localSelected.includes(b.id));

  return (
    <Paper variant="outlined" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Select Bullets
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {localSelected.length} selected - drag to reorder
        </Typography>
      </Box>

      <Box sx={{ flex: 1, overflow: 'auto', p: 1 }}>
        {selectedBullets.length > 0 && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" color="primary" sx={{ px: 1, mb: 1 }}>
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
                    />
                  ))}
                </List>
              </SortableContext>
            </DndContext>
          </Box>
        )}

        {unselectedBullets.length > 0 && (
          <Box>
            <Typography variant="subtitle2" color="text.secondary" sx={{ px: 1, mb: 1 }}>
              Available Bullets
            </Typography>
            <List dense disablePadding>
              {unselectedBullets.map((bullet) => (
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
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography color="text.secondary">
              No bullets in your library. Add bullets first.
            </Typography>
          </Box>
        )}
      </Box>
    </Paper>
  );
}
