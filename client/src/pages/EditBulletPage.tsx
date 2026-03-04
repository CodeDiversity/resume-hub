import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Container,
  Typography,
  Button,
  Alert,
  CircularProgress,
  TextField,
  Slider,
  Chip,
  Stack,
  Paper,
} from "@mui/material";
import {
  useGetBulletQuery,
  useUpdateBulletMutation,
} from "@/features/bullets/bulletsApi";
import {
  BreadcrumbsNav,
  type BreadcrumbItem,
} from "@/components/common/BreadcrumbsNav";
import type { Bullet } from "@/services/bullets";

const TAG_OPTIONS = [
  "tech",
  "domain",
  "impact",
  "seniority",
  "leadership",
  "communication",
];

export function EditBulletPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    data: bullet,
    isLoading: loading,
    error,
  } = useGetBulletQuery(id || "", { skip: !id });
  const [updateBulletApi, { isLoading: updating }] = useUpdateBulletMutation();

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4, textAlign: "center" }}>
        <CircularProgress />
        <Typography mt={2}>Loading bullet...</Typography>
      </Container>
    );
  }

  if (error || !bullet) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">
          {(error as Error)?.message || "Bullet not found"}
        </Alert>
        <Button onClick={() => navigate("/bullets")} sx={{ mt: 2 }}>
          Back to Library
        </Button>
      </Container>
    );
  }

  return (
    <EditBulletForm
      key={bullet.id}
      bullet={bullet}
      updating={updating}
      onSave={updateBulletApi}
      onNavigate={navigate}
    />
  );
}

interface EditBulletFormProps {
  bullet: Bullet;
  updating: boolean;
  onSave: ReturnType<typeof useUpdateBulletMutation>[0];
  onNavigate: ReturnType<typeof useNavigate>;
}

function EditBulletForm({
  bullet,
  updating,
  onSave,
  onNavigate,
}: EditBulletFormProps) {
  const [text, setText] = useState(() => bullet.text);
  const [strength, setStrength] = useState(() => bullet.strength || 3);
  const [selectedTags, setSelectedTags] = useState<string[]>(
    () => bullet.tags?.map((tag) => tag.name) || [],
  );
  const [newTag, setNewTag] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSave = async () => {
    if (!text.trim()) return;

    try {
      await onSave({
        id: bullet.id,
        data: { text, strength, tags: selectedTags },
      }).unwrap();
      setSuccess(true);
      setTimeout(() => onNavigate("/bullets"), 1500);
    } catch {
      // Error handling
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  };

  const addCustomTag = () => {
    if (newTag.trim() && !selectedTags.includes(newTag.trim())) {
      setSelectedTags((prev) => [...prev, newTag.trim()]);
      setNewTag("");
    }
  };

  const breadcrumbs: BreadcrumbItem[] = [
    { label: "Dashboard", to: "/dashboard" },
    { label: "Bullets", to: "/bullets" },
    { label: "Edit Bullet" },
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <BreadcrumbsNav items={breadcrumbs} />

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Typography variant="h4">Edit Bullet</Typography>
        <Button variant="outlined" onClick={() => onNavigate("/bullets")}>
          Back to Library
        </Button>
      </Box>

      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          Bullet updated successfully! Redirecting to library...
        </Alert>
      )}

      <Box
        sx={{
          display: "flex",
          gap: 3,
          flexDirection: { xs: "column", md: "row" },
        }}
      >
        <Box sx={{ flex: 1 }}>
          <TextField
            fullWidth
            label="Bullet Text"
            multiline
            rows={4}
            value={text}
            onChange={(event) => setText(event.target.value)}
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
              onChange={(event) => setNewTag(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addCustomTag();
                }
              }}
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
        </Box>

        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" gutterBottom>
            Preview
          </Typography>
          <Paper variant="outlined" sx={{ p: 2, bgcolor: "grey.50" }}>
            <Typography>{text || "Your bullet will appear here..."}</Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ mt: 1, display: "block" }}
            >
              Strength: {strength}/5
            </Typography>
          </Paper>
        </Box>
      </Box>

      <Box sx={{ mt: 3, display: "flex", justifyContent: "flex-end", gap: 2 }}>
        <Button variant="outlined" onClick={() => onNavigate("/bullets")}>
          Cancel
        </Button>
        <Button
          variant="contained"
          size="large"
          onClick={handleSave}
          disabled={updating || !text.trim()}
        >
          {updating ? "Saving..." : "Save Changes"}
        </Button>
      </Box>
    </Container>
  );
}

export default EditBulletPage;
