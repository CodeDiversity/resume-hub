import { useEffect, useMemo, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import {
  nextStep,
  previousStep,
  setStep,
  setMetadata,
  updateMetadata,
  updateHeader,
  setSelectedBulletIds,
  setWorkHistoryBulletIds,
  setSelectedSkillIds,
  setSelectedProjectIds,
  setSections,
  reorderSections,
  setSectionVisibility,
  setDraft,
  setTemplate,
  setThemeColor,
  setFontFamily,
  setStyling,
  resetStyling,
  updateCoverLetterDraft,
  setBulletOverride,
  editBulletOverride,
  removeBulletOverride,
  clearAllBulletOverrides,
} from '@/features/resumes/redux/builderSlice';
import type {
  ResumeBuilderDraft,
  ResumeBuilderHeader,
  ResumeBuilderMetadata,
  ResumeBuilderStageId,
  ResumeBuilderStyling,
  ResumeSectionNode,
  TemplateId,
  FontFamily,
  BulletOverride,
  ResumeBuilderCoverLetterDraft,
} from '@/features/resumes/components/build-resume/types';

export const useResumeBuilderDraft = (initialDraft?: ResumeBuilderDraft) => {
  const dispatch = useAppDispatch();
  const draft = useAppSelector((state) => state.builder);
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (initialDraft && !hasInitialized.current) {
      dispatch(setDraft(initialDraft));
      hasInitialized.current = true;
    }
  }, [initialDraft, dispatch]);

  const actions = useMemo(() => {
    return {
      setDraft: (draft: ResumeBuilderDraft) => dispatch(setDraft(draft)),
      nextStep: () => dispatch(nextStep()),
      previousStep: () => dispatch(previousStep()),
      setStep: (step: ResumeBuilderStageId) => dispatch(setStep(step)),
      setMetadata: (metadata: ResumeBuilderMetadata) => dispatch(setMetadata(metadata)),
      updateMetadata: (metadata: Partial<ResumeBuilderMetadata>) =>
        dispatch(updateMetadata(metadata)),
      updateHeader: (header: Partial<ResumeBuilderHeader>) =>
        dispatch(updateHeader(header)),
      setSelectedBulletIds: (ids: string[]) => dispatch(setSelectedBulletIds(ids)),
      setWorkHistoryBulletIds: (ids: string[]) =>
        dispatch(setWorkHistoryBulletIds(ids)),
      setSelectedSkillIds: (ids: string[]) => dispatch(setSelectedSkillIds(ids)),
      setSelectedProjectIds: (ids: string[]) => dispatch(setSelectedProjectIds(ids)),
      setSections: (sections: ResumeSectionNode[]) => dispatch(setSections(sections)),
      reorderSections: (from: number, to: number) =>
        dispatch(reorderSections({ from, to })),
      setSectionVisibility: (index: number, visible: boolean) =>
        dispatch(setSectionVisibility({ index, visible })),
      setTemplate: (templateId: TemplateId) => dispatch(setTemplate(templateId)),
      setThemeColor: (themeColor: string) => dispatch(setThemeColor(themeColor)),
      setFontFamily: (fontFamily: FontFamily) => dispatch(setFontFamily(fontFamily)),
      setStyling: (styling: ResumeBuilderStyling) => dispatch(setStyling(styling)),
      resetStyling: () => dispatch(resetStyling()),
      updateCoverLetterDraft: (coverLetter: Partial<ResumeBuilderCoverLetterDraft>) =>
        dispatch(updateCoverLetterDraft(coverLetter)),
      // Bullet override actions for reversible AI rewrites
      setBulletOverride: (override: BulletOverride) => dispatch(setBulletOverride(override)),
      editBulletOverride: (bulletId: string, rewrittenText: string) =>
        dispatch(editBulletOverride({ bulletId, rewrittenText })),
      removeBulletOverride: (bulletId: string) => dispatch(removeBulletOverride(bulletId)),
      clearAllBulletOverrides: () => dispatch(clearAllBulletOverrides()),
    };
  }, [dispatch]);

  return { draft, actions };
};
