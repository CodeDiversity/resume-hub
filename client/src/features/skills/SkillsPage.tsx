import { useState, useCallback } from "react";
import { Box, Tabs, Tab, Typography, CircularProgress } from "@mui/material";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import SkillCategoryTab from "@/features/skills/SkillCategoryTab";
import SkillQuickAdd from "@/features/skills/SkillQuickAdd";
import SkillEditModal from "@/features/skills/SkillEditModal";
import {
  getSkills,
  createSkill,
  updateSkill,
  deleteSkill,
} from "@/services/skills";
import type {
  Skill,
  CreateSkillDto,
  UpdateSkillDto,
} from "@/services/skills";
import { SkillCategory } from "@/services/skills";

type TabValue = "TECHNICAL" | "SOFT" | "LANGUAGE" | "TOOL";

const tabs: { value: TabValue; label: string }[] = [
  { value: "TECHNICAL", label: "Technical" },
  { value: "SOFT", label: "Soft Skills" },
  { value: "LANGUAGE", label: "Languages" },
  { value: "TOOL", label: "Tools" },
];

export default function SkillsPage() {
  const [currentTab, setCurrentTab] = useState<TabValue>("TECHNICAL");
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | undefined>(
    undefined,
  );
  const queryClient = useQueryClient();

  const { data: skills = [], isLoading } = useQuery({
    queryKey: ["skills"],
    queryFn: getSkills,
  });

  const createMutation = useMutation({
    mutationFn: createSkill,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["skills"] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateSkillDto }) =>
      updateSkill(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["skills"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteSkill,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["skills"] });
    },
  });

  // Group skills by category
  const skillsByCategory: Record<SkillCategory, Skill[]> = {
    TECHNICAL: skills.filter((s) => s.category === "TECHNICAL"),
    SOFT: skills.filter((s) => s.category === "SOFT"),
    LANGUAGE: skills.filter((s) => s.category === "LANGUAGE"),
    TOOL: skills.filter((s) => s.category === "TOOL"),
  };

  const handleTabChange = (_: React.SyntheticEvent, newValue: TabValue) => {
    setCurrentTab(newValue);
  };

  const handleAdd = useCallback(
    (data: CreateSkillDto) => {
      createMutation.mutate(data);
    },
    [createMutation],
  );

  const handleEdit = useCallback((skill: Skill) => {
    setEditingSkill(skill);
    setEditModalOpen(true);
  }, []);

  const handleEditModalClose = useCallback(() => {
    setEditModalOpen(false);
    setEditingSkill(undefined);
  }, []);

  const handleSave = useCallback(
    (data: CreateSkillDto | UpdateSkillDto) => {
      if (editingSkill) {
        updateMutation.mutate({ id: editingSkill.id, data });
      } else {
        createMutation.mutate(data as CreateSkillDto);
      }
    },
    [editingSkill, updateMutation, createMutation],
  );

  const handleDelete = useCallback(
    (id: string) => {
      deleteMutation.mutate(id);
    },
    [deleteMutation],
  );

  const getTabLabel = (value: TabValue) => {
    const count = skillsByCategory[value].length;
    const tab = tabs.find((t) => t.value === value);
    return `${tab?.label} (${count})`;
  };

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ px: 3, py: 2 }}>
      <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>
        Skills
      </Typography>

      <Tabs
        value={currentTab}
        onChange={handleTabChange}
        sx={{ borderBottom: 1, borderColor: "divider" }}
      >
        {tabs.map((tab) => (
          <Tab
            key={tab.value}
            label={getTabLabel(tab.value)}
            value={tab.value}
          />
        ))}
      </Tabs>

      <SkillQuickAdd category={currentTab} onAdd={handleAdd} />

      <SkillCategoryTab
        category={currentTab}
        skills={skillsByCategory[currentTab]}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <SkillEditModal
        skill={editingSkill}
        isOpen={editModalOpen}
        onClose={handleEditModalClose}
        onSave={handleSave}
      />
    </Box>
  );
}
