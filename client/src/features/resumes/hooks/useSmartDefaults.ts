import { useEffect, useRef, useCallback } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface SmartDefaultsSelections {
  skillIds: string[];
  projectIds: string[];
  bulletIds: string[];
}

interface KeywordMatch {
  text: string;
  category: string;
  canonicalId: string;
}

interface JobWithKeywords {
  id: string;
  keywords?: KeywordMatch[];
}

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function fetchLastUsedSelections(): Promise<SmartDefaultsSelections | null> {
  const response = await fetch(`${API_BASE}/smart-defaults/selections`, {
    headers: getAuthHeaders(),
  });
  if (!response.ok) return null;
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function saveLastUsedSelections(selections: SmartDefaultsSelections): Promise<void> {
  const response = await fetch(`${API_BASE}/smart-defaults/selections`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(selections),
  });
  if (!response.ok) throw new Error('Failed to save selections');
}

export function useSmartDefaults(options: {
  userId: string;
  allSkills: Array<{ id: string; name: string }>;
  allProjects: Array<{ id: string }>;
  allBullets: Array<{ id: string; text: string }>;
  selectedJob: JobWithKeywords | null;
  onSelectionsChange: (selections: SmartDefaultsSelections) => void;
}) {
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pendingRef = useRef<AbortController | null>(null);

  // D-12: Load last-used selections on mount
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const lastUsed = await fetchLastUsedSelections();
      if (cancelled) return;

      if (lastUsed && (lastUsed.skillIds.length > 0 || lastUsed.projectIds.length > 0 || lastUsed.bulletIds.length > 0)) {
        // DEF-01: Apply last-used selections
        options.onSelectionsChange({
          skillIds: lastUsed.skillIds,
          projectIds: lastUsed.projectIds,
          bulletIds: lastUsed.bulletIds,
        });
      } else {
        // DEF-04/DEF-05: All items when no last-used AND no job selected
        options.onSelectionsChange({
          skillIds: options.allSkills.map(s => s.id),
          projectIds: options.allProjects.map(p => p.id),
          bulletIds: options.allBullets.map(b => b.id),
        });
      }
    })();
    return () => { cancelled = true; };
  }, [options.userId]);

  // D-01: Debounced recompute on job selection change (300ms)
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (pendingRef.current) pendingRef.current.abort();

    debounceRef.current = setTimeout(async () => {
      if (!options.selectedJob) {
        // D-08/D-09: No job selected — include all items (DEF-04/DEF-05)
        options.onSelectionsChange({
          skillIds: options.allSkills.map(s => s.id),
          projectIds: options.allProjects.map(p => p.id),
          bulletIds: options.allBullets.map(b => b.id),
        });
        return;
      }

      // Cancel previous if still pending
      const controller = new AbortController();
      pendingRef.current = controller;

      // D-06: Merge strategy — last-used UNION keyword-matched, deduplicated
      const lastUsed = await fetchLastUsedSelections();
      if (controller.signal.aborted) return;

      const lastUsedSkillIds = lastUsed?.skillIds ?? [];
      const lastUsedProjectIds = lastUsed?.projectIds ?? [];
      const lastUsedBulletIds = lastUsed?.bulletIds ?? [];

      // Client-side keyword matching (mirrors server-side tokenization)
      const keywordStrings = (options.selectedJob.keywords ?? []).map(k => k.text.toLowerCase());
      const keywordTokens = keywordStrings.flatMap(k => k.split(/[\s\p{P}]+/u).filter(t => t.length >= 2));

      // Match skills (DEF-02)
      const matchedSkillIds = options.allSkills
        .filter(skill => {
          const skillTokens = skill.name.toLowerCase().split(/[\s\p{P}]+/u);
          return skillTokens.some(st => keywordTokens.some(kt => st.includes(kt)));
        })
        .map(s => s.id);

      // Match bullets (DEF-03)
      const matchedBulletIds = options.allBullets
        .filter(bullet => {
          const bulletTokens = bullet.text.toLowerCase().split(/[\s\p{P}]+/u);
          return bulletTokens.some(bt => keywordTokens.some(kt => bt.includes(kt)));
        })
        .map(b => b.id);

      // D-05: Union merge, deduplicated
      const mergedSkillIds = [...new Set([...lastUsedSkillIds, ...matchedSkillIds])];
      const mergedProjectIds = [...new Set([...lastUsedProjectIds])]; // Projects not keyword-matched in Phase 140
      const mergedBulletIds = [...new Set([...lastUsedBulletIds, ...matchedBulletIds])];

      if (!controller.signal.aborted) {
        options.onSelectionsChange({
          skillIds: mergedSkillIds,
          projectIds: mergedProjectIds,
          bulletIds: mergedBulletIds,
        });
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [options.selectedJob?.id]);

  // Save on confirmation (D-11)
  const saveSelections = useCallback(async (selections: SmartDefaultsSelections) => {
    await saveLastUsedSelections(selections);
  }, []);

  return { saveSelections };
}

export type { SmartDefaultsSelections };
export { saveLastUsedSelections };
