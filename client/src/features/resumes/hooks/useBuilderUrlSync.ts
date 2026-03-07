import { useEffect, useMemo, useRef } from 'react';
import type { ResumeBuilderDraft } from '@/features/resumes/components/build-resume/types';

interface UseBuilderUrlSyncProps {
  draft: ResumeBuilderDraft;
  actions: {
    setWorkHistoryBulletIds: (ids: string[]) => void;
    setSelectedSkillIds: (ids: string[]) => void;
  };
}

export const useBuilderUrlSync = ({ draft, actions }: UseBuilderUrlSyncProps) => {
  const searchParamsString = typeof window !== 'undefined' ? window.location.search : '';
  
  const initialUrlParams = useMemo(() => {
    const params = new URLSearchParams(searchParamsString);
    const autoAddId = params.get('autoAdd');
    const type = params.get('type');
    const autoCreate = params.get('autoCreate');
    const keyword = params.get('keyword');
    const shouldOpenTailoring = Boolean((autoAddId && type) || (autoCreate && keyword));

    return {
      autoAddId,
      type,
      autoCreate,
      keyword,
      shouldOpenTailoring,
    };
  }, [searchParamsString]);

  const hasHandledUrlParams = useRef(Boolean(initialUrlParams.autoCreate && initialUrlParams.keyword));

  useEffect(() => {
    if (hasHandledUrlParams.current) return;

    const { autoAddId, type, autoCreate, keyword } = initialUrlParams;

    if (autoAddId && type) {
      if (type === 'bullet') {
        if (!draft.selections.workHistoryBulletIds.includes(autoAddId)) {
          actions.setWorkHistoryBulletIds([...draft.selections.workHistoryBulletIds, autoAddId]);
        }
      } else if (type === 'skill') {
        if (!draft.selections.skillIds.includes(autoAddId)) {
          actions.setSelectedSkillIds([...draft.selections.skillIds, autoAddId]);
        }
      }
      hasHandledUrlParams.current = true;
    } else if (autoCreate && keyword) {
      hasHandledUrlParams.current = true;
    }
  }, [actions, draft.selections.skillIds, draft.selections.workHistoryBulletIds, initialUrlParams]);

  return { initialUrlParams };
};
