import { useState, useCallback } from "react";
import type { CreateSkillDto, UpdateSkillDto, Skill } from "@/services/skills";
import type { AppDispatch } from "@/app/store";
import { showSnackbar } from "@/features/ui/uiSlice";

export interface UseSkillDialogParams {
  createSkill: (data: CreateSkillDto) => Promise<{ data: Skill }>;
  setSkills: React.Dispatch<React.SetStateAction<Skill[]>>;
  skillIds: string[];
  setSelectedSkillIds: (ids: string[]) => void;
  dispatch: AppDispatch;
}

export interface UseSkillDialogReturn {
  isCreateSkillDialogOpen: boolean;
  skillFormInitialName: string | undefined;
  setIsCreateSkillDialogOpen: (open: boolean) => void;
  handleOpenCreateSkillDialog: (initialName?: string) => void;
  handleCreateSkillSave: (data: CreateSkillDto | UpdateSkillDto) => Promise<void>;
}

export function useSkillDialog({
  createSkill,
  setSkills,
  skillIds,
  setSelectedSkillIds,
  dispatch,
}: UseSkillDialogParams): UseSkillDialogReturn {
  const [isCreateSkillDialogOpen, setIsCreateSkillDialogOpen] = useState(false);
  const [skillFormInitialName, setSkillFormInitialName] = useState<string | undefined>(undefined);

  const handleOpenCreateSkillDialog = useCallback((initialName?: string) => {
    setSkillFormInitialName(initialName);
    setIsCreateSkillDialogOpen(true);
  }, []);

  const handleCreateSkillSave = useCallback(
    async (data: CreateSkillDto | UpdateSkillDto) => {
      try {
        const createdSkill = await createSkill(data as CreateSkillDto);
        const createdSkillData = createdSkill.data;
        setSkills((prev) => [...prev, createdSkillData]);
        setSelectedSkillIds(Array.from(new Set([...skillIds, createdSkillData.id])));
        dispatch(
          showSnackbar({
            message: "Skill created and added to resume.",
            severity: "success",
          }),
        );
      } catch {
        dispatch(
          showSnackbar({
            message: "Could not create skill.",
            severity: "error",
          }),
        );
      }
    },
    [createSkill, setSkills, skillIds, setSelectedSkillIds, dispatch],
  );

  return {
    isCreateSkillDialogOpen,
    skillFormInitialName,
    setIsCreateSkillDialogOpen,
    handleOpenCreateSkillDialog,
    handleCreateSkillSave,
  };
}
