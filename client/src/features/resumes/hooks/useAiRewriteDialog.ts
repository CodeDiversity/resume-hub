import { useState, useCallback } from 'react';
import { showSnackbar } from '@/features/ui/uiSlice';
import type { AppDispatch } from '@/app/store';
import type { BulletOverride } from '@/features/resumes/components/build-resume/types';

interface UseAiRewriteDialogParams {
  saveBullet: (bulletId: string, text: string) => Promise<void>;
  removeBulletOverride: (bulletId: string) => void;
  setBulletOverride?: (override: BulletOverride) => void;
  editBulletOverride?: (bulletId: string, rewrittenText: string) => void;
  dispatch: AppDispatch;
  jobId?: string;
}

export function useAiRewriteDialog(params: UseAiRewriteDialogParams) {
  const {
    saveBullet,
    removeBulletOverride,
    setBulletOverride,
    editBulletOverride,
    dispatch,
  } = params;

  const [aiRewriteDialogOpen, setAiRewriteDialogOpen] = useState(false);
  const [aiRewriteBulletId, setAiRewriteBulletId] = useState<string | null>(null);
  const [aiRewriteOriginalText, setAiRewriteOriginalText] = useState<string>('');

  const handleOpenAiRewrite = useCallback((bulletId: string, originalText: string) => {
    setAiRewriteBulletId(bulletId);
    setAiRewriteOriginalText(originalText);
    setAiRewriteDialogOpen(true);
  }, []);

  const handleCloseAiRewrite = useCallback(() => {
    setAiRewriteDialogOpen(false);
    setAiRewriteBulletId(null);
    setAiRewriteOriginalText('');
  }, []);

  const handleAcceptAiRewrite = useCallback(async (rewrittenText: string) => {
    if (!aiRewriteBulletId) return;

    try {
      await saveBullet(aiRewriteBulletId, rewrittenText);
      // Clear the override after successful global save (Draft marker replaced by Saved globally marker)
      removeBulletOverride(aiRewriteBulletId);
      dispatch(
        showSnackbar({
          message: 'AI rewrite accepted and saved globally.',
          severity: 'success',
        }),
      );
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save rewrite globally';
      dispatch(
        showSnackbar({
          message: errorMessage,
          severity: 'error',
        }),
      );
      // Re-throw the original error so AiRewriteDialog can detect the error type
      throw err;
    }
  }, [aiRewriteBulletId, saveBullet, removeBulletOverride, dispatch]);

  const handleRevertAiRewrite = useCallback((bulletId: string) => {
    removeBulletOverride(bulletId);
    dispatch(
      showSnackbar({
        message: 'AI rewrite reverted.',
        severity: 'info',
      }),
    );
  }, [removeBulletOverride, dispatch]);

  return {
    aiRewriteDialogOpen,
    aiRewriteBulletId,
    aiRewriteOriginalText,
    handleOpenAiRewrite,
    handleCloseAiRewrite,
    handleAcceptAiRewrite,
    handleRevertAiRewrite,
    setBulletOverride,
    editBulletOverride,
  };
}
