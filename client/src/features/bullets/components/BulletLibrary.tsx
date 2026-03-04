import { useState, useEffect } from "react";
import {
  Box,
  Grid,
  Typography,
  Button,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Paper,
  Skeleton,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import {
  useGetBulletsQuery,
  useCreateBulletMutation,
  useUpdateBulletMutation,
  useDeleteBulletMutation,
} from "@/features/bullets/bulletsApi";
import BulletCard from "@/features/bullets/components/BulletCard";
import BulletForm from "@/features/bullets/components/BulletForm";
import type {
  Bullet,
  CreateBulletDto,
  UpdateBulletDto,
} from "@/services/bullets";
import {
  getWorkHistoryList,
  getBulletsByWorkHistory,
  linkBullet,
  unlinkBullet,
} from "@/services/workHistory";
import { useAppDispatch } from "@/app/hooks";
import { showSnackbar } from "@/features/ui/uiSlice";

const ALL_TAGS = [
  "tech",
  "domain",
  "impact",
  "seniority",
  "leadership",
  "communication",
];

export default function BulletLibrary() {
  const dispatch = useAppDispatch();
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedWorkHistoryId, setSelectedWorkHistoryId] =
    useState<string>("");
  const [workHistories, setWorkHistories] = useState<
    { id: string; company: string; title: string }[]
  >([]);
  const [filteredBullets, setFilteredBullets] = useState<Bullet[] | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingBullet, setEditingBullet] = useState<Bullet | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Fetch work histories on mount
  useEffect(() => {
    getWorkHistoryList()
      .then(setWorkHistories)
      .catch(() => {
        // Handle silently - work history filter is optional
      });
  }, []);

  const tagFilters = selectedTags.length > 0 ? selectedTags : undefined;
  const {
    data: bullets = [],
    isLoading: loading,
    error,
  } = useGetBulletsQuery(tagFilters);

  // Fetch bullets by work history when filter changes
  useEffect(() => {
    if (!selectedWorkHistoryId) {
      return;
    }

    getBulletsByWorkHistory(selectedWorkHistoryId)
      .then(setFilteredBullets)
      .catch(() => {
        setFilteredBullets([]);
      });
  }, [selectedWorkHistoryId]);
  const [createBullet] = useCreateBulletMutation();
  const [updateBullet] = useUpdateBulletMutation();
  const [deleteBullet, { isLoading: deleting }] = useDeleteBulletMutation();

  const handleTagChange = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleSubmit = async (
    data: CreateBulletDto | UpdateBulletDto,
    workHistoryIds: string[],
  ) => {
    try {
      let bulletId: string;
      if (editingBullet) {
        await updateBullet({ id: editingBullet.id, data }).unwrap();
        bulletId = editingBullet.id;
      } else {
        const result = await createBullet(data as CreateBulletDto).unwrap();
        bulletId = result.id;
        dispatch(
          showSnackbar({
            message: "Bullet created successfully!",
            severity: "success",
          }),
        );
      }

      // Handle work history associations
      const currentWorkHistoryIds =
        editingBullet?.workHistories?.map((wh) => wh.id) || [];
      const newWorkHistoryIds = workHistoryIds || [];

      // Unlink from work histories that were removed
      for (const whId of currentWorkHistoryIds) {
        if (!newWorkHistoryIds.includes(whId)) {
          try {
            await unlinkBullet(whId, bulletId);
          } catch {
            // Continue even if unlink fails
          }
        }
      }

      // Link to new work histories
      for (const whId of newWorkHistoryIds) {
        if (!currentWorkHistoryIds.includes(whId)) {
          try {
            await linkBullet(whId, bulletId);
          } catch {
            // Continue even if link fails
          }
        }
      }

      setEditingBullet(null);
    } catch {
      // Error handling
    }
  };

  const handleEdit = (bullet: Bullet) => {
    setEditingBullet(bullet);
    setFormOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (deletingId) {
      try {
        await deleteBullet(deletingId).unwrap();
      } catch {
        // Error handling
      }
    }
    setDeleteDialogOpen(false);
    setDeletingId(null);
  };

  const handleFormClose = () => {
    setFormOpen(false);
    setEditingBullet(null);
  };

  return (
    <Box sx={{ display: "flex", gap: 3 }}>
      {/* Filter Sidebar */}
      <Paper sx={{ p: 2, width: 200, flexShrink: 0, height: "fit-content" }}>
        <Typography variant="subtitle2" gutterBottom>
          Filter by Tags
        </Typography>
        <FormGroup>
          {ALL_TAGS.map((tag) => (
            <FormControlLabel
              key={tag}
              control={
                <Checkbox
                  size="small"
                  checked={selectedTags.includes(tag)}
                  onChange={() => handleTagChange(tag)}
                />
              }
              label={tag}
              sx={{ "& .MuiFormControlLabel-label": { fontSize: 14 } }}
            />
          ))}
        </FormGroup>
        {selectedTags.length > 0 && (
          <Button
            size="small"
            onClick={() => setSelectedTags([])}
            sx={{ mt: 1 }}
          >
            Clear filters
          </Button>
        )}

        {/* Work History Filter */}
        <Box sx={{ mt: 3, pt: 2, borderTop: 1, borderColor: "divider" }}>
          <Typography variant="subtitle2" gutterBottom>
            Filter by Work History
          </Typography>
          <FormControl size="small" fullWidth>
            <InputLabel id="work-history-filter-label">Select Job</InputLabel>
            <Select
              labelId="work-history-filter-label"
              value={selectedWorkHistoryId}
              label="Select Job"
              onChange={(e) => {
                const nextValue = e.target.value;
                setSelectedWorkHistoryId(nextValue);
                if (!nextValue) {
                  setFilteredBullets(null);
                }
              }}
            >
              <MenuItem value="">
                <em>All Bullets</em>
              </MenuItem>
              {workHistories.map((wh) => (
                <MenuItem key={wh.id} value={wh.id}>
                  {wh.company} - {wh.title}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          {selectedWorkHistoryId && (
            <Button
              size="small"
              onClick={() => {
                setSelectedWorkHistoryId("");
                setFilteredBullets(null);
              }}
              sx={{ mt: 1 }}
            >
              Clear filter
            </Button>
          )}
        </Box>
      </Paper>

      {/* Bullet Grid */}
      <Box sx={{ flex: 1 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 3,
          }}
        >
          <Typography variant="h5">
            My Bullets{" "}
            {filteredBullets !== null
              ? `(${filteredBullets.length})`
              : bullets.length > 0 && `(${bullets.length})`}
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setFormOpen(true)}
          >
            Add Bullet
          </Button>
        </Box>

        {loading && (
          <Grid container spacing={2}>
            {[1, 2, 3, 4, 5, 7].map((n) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={n}>
                <Paper
                  sx={{
                    p: 2,
                    border: "1px solid",
                    borderColor: "divider",
                  }}
                >
                  <Skeleton
                    variant="text"
                    width="60%"
                    height={28}
                    animation="wave"
                  />
                  <Skeleton variant="text" width="90%" animation="wave" />
                  <Skeleton variant="text" width="80%" animation="wave" />
                  <Skeleton
                    variant="text"
                    width="40%"
                    sx={{ mt: 1 }}
                    animation="wave"
                  />
                  <Box sx={{ mt: 1.5, display: "flex", gap: 0.5 }}>
                    <Skeleton
                      variant="rounded"
                      width={60}
                      height={24}
                      animation="wave"
                    />
                    <Skeleton
                      variant="rounded"
                      width={60}
                      height={24}
                      animation="wave"
                    />
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {(error as Error)?.message || "Failed to load bullets"}
          </Alert>
        )}

        {!loading &&
          !error &&
          (filteredBullets !== null
            ? filteredBullets.length === 0
            : bullets.length === 0) && (
            <Alert severity="info">
              {selectedWorkHistoryId
                ? "No bullets linked to this work history."
                : selectedTags.length > 0
                  ? "No bullets match the selected filters."
                  : "No bullets yet. Add your first bullet to get started!"}
            </Alert>
          )}

        <Grid container spacing={2}>
          {(filteredBullets !== null ? filteredBullets : bullets).map(
            (bullet) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={bullet.id}>
                <BulletCard
                  bullet={bullet}
                  onEdit={handleEdit}
                  onDelete={handleDeleteClick}
                />
              </Grid>
            ),
          )}
        </Grid>
      </Box>

      {/* Create/Edit Form */}
      <BulletForm
        open={formOpen}
        onClose={handleFormClose}
        onSubmit={handleSubmit}
        bullet={editingBullet}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete Bullet?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this bullet? This action cannot be
            undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            disabled={deleting}
          >
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
