import { useState, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Slider,
  Box,
  Typography,
  Chip,
  Stack,
  Autocomplete,
} from "@mui/material";
import type {
  Bullet,
  CreateBulletDto,
  UpdateBulletDto,
} from "@/services/bullets";
import { getWorkHistoryList, type WorkHistory } from "@/services/workHistory";

interface BulletFormProps {
  open: boolean;
  onClose: () => void;
  onDirtyChange?: (isDirty: boolean) => void;
  onSubmit: (
    data: CreateBulletDto | UpdateBulletDto,
    workHistoryIds: string[],
  ) => Promise<void>;
  bullet?: Bullet | null;
  initialTags?: string[];
}

const TAG_OPTIONS = [
  "tech",
  "domain",
  "impact",
  "seniority",
  "leadership",
  "communication",
];
const MAX_BULLET_LENGTH = 500;
const EMPTY_TAGS: string[] = [];
const normalizeTags = (tags: unknown): string[] => {
  if (Array.isArray(tags)) {
    return tags.filter((tag): tag is string => typeof tag === "string");
  }
  if (typeof tags === "string" && tags.trim()) {
    return [tags];
  }
  return [];
};

export default function BulletForm({
  open,
  onClose,
  onDirtyChange,
  onSubmit,
  bullet,
  initialTags = EMPTY_TAGS,
}: BulletFormProps) {
  const [text, setText] = useState("");
  const [strength, setStrength] = useState(3);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [textError, setTextError] = useState("");
  const [workHistories, setWorkHistories] = useState<WorkHistory[]>([]);
  const [selectedWorkHistories, setSelectedWorkHistories] = useState<
    WorkHistory[]
  >([]);
  const [loadingWorkHistories, setLoadingWorkHistories] = useState(false);
  const initialWorkHistoryIds = useMemo(
    () =>
      bullet?.workHistories
        ?.map((workHistory) => workHistory.id)
        .sort()
        .join(",") ?? "",
    [bullet?.workHistories],
  );
  const selectedWorkHistoryIds = useMemo(
    () =>
      selectedWorkHistories
        .map((workHistory) => workHistory.id)
        .sort()
        .join(","),
    [selectedWorkHistories],
  );
  const initialTagIds = useMemo(
    () =>
      bullet?.tags
        ?.map((tag) => tag.name)
        .sort()
        .join(",") ?? "",
    [bullet?.tags],
  );
  const selectedTagIds = useMemo(
    () => normalizeTags(selectedTags).sort().join(","),
    [selectedTags],
  );

  const validateText = (value: string): string => {
    if (!value.trim()) return "Content is required";
    if (value.length > MAX_BULLET_LENGTH) return "Max 500 characters exceeded";
    return "";
  };

  const handleTextBlur = () => {
    setTextError(validateText(text));
  };

  // Fetch work histories when form opens
  useEffect(() => {
    if (open) {
      setLoadingWorkHistories(true);
      getWorkHistoryList()
        .then(setWorkHistories)
        .catch(() => {
          // Handle error silently - work history is optional
        })
        .finally(() => setLoadingWorkHistories(false));
    }
  }, [open]);

  // Reset form when bullet or open changes
  const bulletId = bullet?.id;
  useEffect(() => {
    if (open) {
      setText(bullet?.text || "");
      setStrength(bullet?.strength || 3);
      setSelectedTags(
        normalizeTags(bullet?.tags?.map((t) => t.name) ?? initialTags),
      );
      setNewTag("");
    }
  }, [
    bulletId,
    initialTags,
    open,
    bullet?.text,
    bullet?.strength,
    bullet?.tags,
  ]);

  // Sync selected work histories
  useEffect(() => {
    if (open) {
      if (bullet?.workHistories && workHistories.length > 0) {
        const selected = workHistories.filter((wh) =>
          bullet.workHistories?.some((whb) => whb.id === wh.id),
        );
        // Only update if there is an actual change to avoid loops
        const currentIds = selectedWorkHistories.map((wh) => wh.id).join(",");
        const newIds = selected.map((wh) => wh.id).join(",");
        if (currentIds !== newIds) {
          setSelectedWorkHistories(selected);
        }
      } else {
        if (selectedWorkHistories.length > 0) {
          setSelectedWorkHistories([]);
        }
      }
    }
  }, [bulletId, open, workHistories, selectedWorkHistories, bullet?.workHistories]);

  useEffect(() => {
    if (!open) {
      onDirtyChange?.(false);
      return;
    }

    const initialText = bullet?.text ?? "";
    const initialStrength = bullet?.strength || 3;
    const isDirty =
      text !== initialText ||
      strength !== initialStrength ||
      selectedTagIds !== initialTagIds ||
      selectedWorkHistoryIds !== initialWorkHistoryIds;
    onDirtyChange?.(isDirty);
  }, [
    bullet?.strength,
    bullet?.text,
    initialTagIds,
    initialWorkHistoryIds,
    onDirtyChange,
    open,
    selectedTagIds,
    selectedWorkHistoryIds,
    text,
    strength,
  ]);

  const handleSubmit = async () => {
    const textValidation = validateText(text);
    setTextError(textValidation);

    if (textValidation) {
      return;
    }

    setSubmitting(true);
    try {
      const data = bullet
        ? { text, strength, tags: selectedTags }
        : { text, strength, tags: selectedTags };
      const workHistoryIds = selectedWorkHistories.map((wh) => wh.id);
      await onSubmit(data, workHistoryIds);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => {
      const safePrev = normalizeTags(prev);
      return safePrev.includes(tag)
        ? safePrev.filter((t) => t !== tag)
        : [...safePrev, tag];
    });
  };

  const addCustomTag = () => {
    const trimmedTag = newTag.trim();
    const safeSelectedTags = normalizeTags(selectedTags);
    if (trimmedTag && !safeSelectedTags.includes(trimmedTag)) {
      setSelectedTags((prev) => [...normalizeTags(prev), trimmedTag]);
      setNewTag("");
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{bullet ? "Edit Bullet" : "Add New Bullet"}</DialogTitle>
      <DialogContent>
        <Box sx={{ mt: 1 }}>
          <TextField
            label="Bullet Text"
            multiline
            rows={3}
            fullWidth
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (textError) setTextError("");
            }}
            onBlur={handleTextBlur}
            error={!!textError}
            helperText={textError || `${text.length}/${MAX_BULLET_LENGTH}`}
            placeholder="e.g., Led a team of 5 engineers to deliver..."
            sx={{ mb: 3 }}
          />

          <Typography gutterBottom>Strength Rating: {strength}</Typography>
          <Slider
            value={strength}
            onChange={(_, value) => setStrength(value as number)}
            min={1}
            max={5}
            step={1}
            marks={[
              { value: 1, label: "1" },
              { value: 2, label: "2" },
              { value: 3, label: "3" },
              { value: 4, label: "4" },
              { value: 5, label: "5" },
            ]}
            sx={{ mb: 3 }}
          />

          <Typography gutterBottom>Tags</Typography>
          <Stack
            direction="row"
            spacing={1}
            sx={{ flexWrap: "wrap", gap: 1, mb: 2 }}
          >
            {TAG_OPTIONS.map((tag) => (
              <Chip
                key={tag}
                label={tag}
                onClick={() => toggleTag(tag)}
                color={selectedTags.includes(tag) ? "primary" : "default"}
                variant={selectedTags.includes(tag) ? "filled" : "outlined"}
                sx={{ cursor: "pointer" }}
              />
            ))}
          </Stack>

          <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
            <TextField
              size="small"
              label="Custom tag"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyPress={(e) =>
                e.key === "Enter" && (e.preventDefault(), addCustomTag())
              }
            />
            <Button
              variant="outlined"
              onClick={addCustomTag}
              disabled={!newTag.trim()}
            >
              Add
            </Button>
          </Box>

          {selectedTags.length > 0 && (
            <Stack
              direction="row"
              spacing={1}
              sx={{ flexWrap: "wrap", gap: 1 }}
            >
              {selectedTags.map((tag) => (
                <Chip
                  key={tag}
                  label={tag}
                  onDelete={() => toggleTag(tag)}
                  size="small"
                />
              ))}
            </Stack>
          )}

          {/* Work History Multi-Select */}
          <Typography gutterBottom sx={{ mt: 3 }}>
            Link to Work History (Optional)
          </Typography>
          <Autocomplete
            multiple
            options={workHistories}
            getOptionLabel={(option) => `${option.company} - ${option.title}`}
            value={selectedWorkHistories}
            onChange={(_, newValue) => setSelectedWorkHistories(newValue)}
            loading={loadingWorkHistories}
            disabled={loadingWorkHistories}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => {
                const { key, ...chipProps } = getTagProps({ index });
                return (
                  <Chip
                    key={key}
                    label={`${option.company} - ${option.title}`}
                    size="small"
                    {...chipProps}
                  />
                );
              })
            }
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder={
                  workHistories.length === 0
                    ? "No work history available"
                    : "Select work histories"
                }
                size="small"
              />
            )}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!text.trim() || submitting}
        >
          {submitting ? "Saving..." : bullet ? "Update" : "Create"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
