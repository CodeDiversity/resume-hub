import { createContext, useContext, type ReactNode } from 'react';
import type { SmartDefaultsSelections } from '@/features/resumes/hooks/useSmartDefaults';

interface SmartDefaultsContextValue {
  autoSelectedIds: SmartDefaultsSelections;
  isAutoSelected: (type: 'skill' | 'project' | 'bullet', id: string) => boolean;
  selectedJobTitle?: string;
}

const SmartDefaultsContext = createContext<SmartDefaultsContextValue>({
  autoSelectedIds: { skillIds: [], projectIds: [], bulletIds: [] },
  isAutoSelected: () => false,
  selectedJobTitle: undefined,
});

export function useSmartDefaultsContext() {
  return useContext(SmartDefaultsContext);
}

interface Props {
  autoSelectedIds: SmartDefaultsSelections;
  selectedJobTitle?: string;
  children: ReactNode;
}

export function SmartDefaultsProvider({ autoSelectedIds, selectedJobTitle, children }: Props) {
  const isAutoSelected = (type: 'skill' | 'project' | 'bullet', id: string): boolean => {
    switch (type) {
      case 'skill': return autoSelectedIds.skillIds.includes(id);
      case 'project': return autoSelectedIds.projectIds.includes(id);
      case 'bullet': return autoSelectedIds.bulletIds.includes(id);
    }
  };

  return (
    <SmartDefaultsContext.Provider value={{ autoSelectedIds, isAutoSelected, selectedJobTitle }}>
      {children}
    </SmartDefaultsContext.Provider>
  );
}
