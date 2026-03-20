import { useRef, useState, useCallback } from "react";

export interface CreateBulletInlineFeedback {
  severity: "success" | "error" | "warning" | "info";
  message: string;
}

export interface UseBulletDialogReturn {
  // Dialog open state
  isCreateBulletDialogOpen: boolean;
  isCreateBulletDialogDirty: boolean;
  bulletFormInitialTags: string[];
  isDiscardConfirmOpen: boolean;
  // Feedback state
  newlyCreatedBulletId: string | null;
  primaryAssociatedWorkHistoryId: string | null;
  createBulletInlineFeedback: CreateBulletInlineFeedback | null;
  // Setters for BuildResumeWorkflow to call
  setIsCreateBulletDialogOpen: (open: boolean) => void;
  setNewlyCreatedBulletId: (id: string | null) => void;
  setPrimaryAssociatedWorkHistoryId: (id: string | null) => void;
  setCreateBulletInlineFeedback: (feedback: CreateBulletInlineFeedback | null) => void;
  setIsCreateBulletDialogDirty: (dirty: boolean) => void;
  setBulletFormInitialTags: (tags: string[]) => void;
  // Handlers
  handleOpenCreateBulletDialog: (initialTags?: string[]) => void;
  closeCreateBulletDialog: () => void;
  handleCloseCreateBulletDialog: () => void;
  handleCancelDiscard: () => void;
  handleConfirmDiscard: () => void;
}

export function useBulletDialog(initialTags?: string[]): UseBulletDialogReturn {
  const isCreateBulletDialogForceClosingRef = useRef(false);

  const [isCreateBulletDialogOpen, setIsCreateBulletDialogOpen] = useState(
    () =>
      !!(initialTags && initialTags.length > 0),
  );
  const [bulletFormInitialTags, setBulletFormInitialTags] = useState<string[]>(
    initialTags ?? [],
  );
  const [isCreateBulletDialogDirty, setIsCreateBulletDialogDirty] = useState(false);
  const [isDiscardConfirmOpen, setIsDiscardConfirmOpen] = useState(false);
  const [newlyCreatedBulletId, setNewlyCreatedBulletId] = useState<string | null>(null);
  const [primaryAssociatedWorkHistoryId, setPrimaryAssociatedWorkHistoryId] = useState<string | null>(null);
  const [createBulletInlineFeedback, setCreateBulletInlineFeedback] = useState<CreateBulletInlineFeedback | null>(null);

  const closeCreateBulletDialog = useCallback(() => {
    isCreateBulletDialogForceClosingRef.current = true;
    setIsDiscardConfirmOpen(false);
    setIsCreateBulletDialogDirty(false);
    setIsCreateBulletDialogOpen(false);
  }, []);

  const handleOpenCreateBulletDialog = useCallback((initialTags: string[] = []) => {
    isCreateBulletDialogForceClosingRef.current = false;
    setCreateBulletInlineFeedback(null);
    setBulletFormInitialTags(initialTags);
    setIsCreateBulletDialogDirty(false);
    setIsDiscardConfirmOpen(false);
    setIsCreateBulletDialogOpen(true);
  }, []);

  const handleCloseCreateBulletDialog = useCallback(() => {
    if (isCreateBulletDialogForceClosingRef.current) {
      closeCreateBulletDialog();
      return;
    }
    if (isCreateBulletDialogDirty) {
      setIsDiscardConfirmOpen(true);
      return;
    }
    closeCreateBulletDialog();
  }, [isCreateBulletDialogDirty, closeCreateBulletDialog]);

  const handleCancelDiscard = useCallback(() => {
    setIsDiscardConfirmOpen(false);
  }, []);

  const handleConfirmDiscard = useCallback(() => {
    closeCreateBulletDialog();
  }, [closeCreateBulletDialog]);

  return {
    // Dialog open state
    isCreateBulletDialogOpen,
    isCreateBulletDialogDirty,
    bulletFormInitialTags,
    isDiscardConfirmOpen,
    // Feedback state
    newlyCreatedBulletId,
    primaryAssociatedWorkHistoryId,
    createBulletInlineFeedback,
    // Setters
    setIsCreateBulletDialogOpen,
    setNewlyCreatedBulletId,
    setPrimaryAssociatedWorkHistoryId,
    setCreateBulletInlineFeedback,
    setIsCreateBulletDialogDirty,
    setBulletFormInitialTags,
    // Handlers
    handleOpenCreateBulletDialog,
    closeCreateBulletDialog,
    handleCloseCreateBulletDialog,
    handleCancelDiscard,
    handleConfirmDiscard,
  };
}
