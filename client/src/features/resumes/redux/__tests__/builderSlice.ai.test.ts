import { describe, it, expect } from 'vitest';
import builderReducer, {
  setBulletOverride,
  editBulletOverride,
  removeBulletOverride,
  clearAllBulletOverrides,
  resetBuilder,
} from '@/features/resumes/redux/builderSlice';
import type { BulletOverride, ResumeBuilderDraft } from '@/features/resumes/components/build-resume/types';

describe('builderSlice bullet overrides', () => {
  const initialState: ResumeBuilderDraft = {
    currentStep: 'personal-info',
    metadata: { name: '', jobId: null },
    selections: {
      bulletIds: [],
      workHistoryBulletIds: [],
      skillIds: [],
      projectIds: [],
    },
    sections: [],
    styling: {
      templateId: 'classic' as const,
      themeColor: '#333333',
      fontFamily: 'Roboto' as const,
    },
    bulletOverrides: {},
  };

  const createMockOverride = (bulletId: string): BulletOverride => ({
    bulletId,
    originalText: 'Original bullet text',
    rewrittenText: 'Rewritten bullet text',
    rationale: 'Improved clarity and impact',
    source: 'ai-rewrite',
    timestamp: Date.now(),
  });

  describe('setBulletOverride', () => {
    it('should add a new bullet override', () => {
      const override = createMockOverride('bullet-1');
      const newState = builderReducer(initialState, setBulletOverride(override));

      expect(newState.bulletOverrides).toHaveProperty('bullet-1');
      expect(newState.bulletOverrides['bullet-1'].rewrittenText).toBe('Rewritten bullet text');
    });

    it('should replace existing override for the same bullet', () => {
      const existingOverride = createMockOverride('bullet-1');
      const stateWithOverride = {
        ...initialState,
        bulletOverrides: { 'bullet-1': existingOverride },
      };

      const newOverride = createMockOverride('bullet-1');
      newOverride.rewrittenText = 'Updated rewrite';
      const newState = builderReducer(stateWithOverride, setBulletOverride(newOverride));

      expect(newState.bulletOverrides['bullet-1'].rewrittenText).toBe('Updated rewrite');
    });

    it('should handle multiple bullet overrides', () => {
      const override1 = createMockOverride('bullet-1');
      const override2 = createMockOverride('bullet-2');

      let state = builderReducer(initialState, setBulletOverride(override1));
      state = builderReducer(state, setBulletOverride(override2));

      expect(Object.keys(state.bulletOverrides)).toHaveLength(2);
      expect(state.bulletOverrides['bullet-1']).toBeDefined();
      expect(state.bulletOverrides['bullet-2']).toBeDefined();
    });
  });

  describe('editBulletOverride', () => {
    it('should update the rewritten text', () => {
      const existingOverride = createMockOverride('bullet-1');
      const stateWithOverride = {
        ...initialState,
        bulletOverrides: { 'bullet-1': existingOverride },
      };

      const newState = builderReducer(
        stateWithOverride,
        editBulletOverride({ bulletId: 'bullet-1', rewrittenText: 'Manually edited text' })
      );

      expect(newState.bulletOverrides['bullet-1'].rewrittenText).toBe('Manually edited text');
      expect(newState.bulletOverrides['bullet-1'].originalText).toBe('Original bullet text');
    });

    it('should update timestamp when editing', () => {
      const originalTimestamp = 1000000000000;
      const existingOverride = { ...createMockOverride('bullet-1'), timestamp: originalTimestamp };
      const stateWithOverride = {
        ...initialState,
        bulletOverrides: { 'bullet-1': existingOverride },
      };

      const newState = builderReducer(
        stateWithOverride,
        editBulletOverride({ bulletId: 'bullet-1', rewrittenText: 'New text' })
      );

      expect(newState.bulletOverrides['bullet-1'].timestamp).toBeGreaterThan(originalTimestamp);
    });

    it('should do nothing if bullet override does not exist', () => {
      const newState = builderReducer(
        initialState,
        editBulletOverride({ bulletId: 'non-existent', rewrittenText: 'New text' })
      );

      expect(newState.bulletOverrides).toEqual({});
    });
  });

  describe('removeBulletOverride', () => {
    it('should remove a specific bullet override', () => {
      const override1 = createMockOverride('bullet-1');
      const override2 = createMockOverride('bullet-2');
      const stateWithOverrides = {
        ...initialState,
        bulletOverrides: {
          'bullet-1': override1,
          'bullet-2': override2,
        },
      };

      const newState = builderReducer(stateWithOverrides, removeBulletOverride('bullet-1'));

      expect(newState.bulletOverrides).not.toHaveProperty('bullet-1');
      expect(newState.bulletOverrides).toHaveProperty('bullet-2');
    });

    it('should handle removing non-existent override', () => {
      const override = createMockOverride('bullet-1');
      const stateWithOverride = {
        ...initialState,
        bulletOverrides: { 'bullet-1': override },
      };

      const newState = builderReducer(stateWithOverride, removeBulletOverride('non-existent'));

      expect(newState.bulletOverrides).toHaveProperty('bullet-1');
    });
  });

  describe('clearAllBulletOverrides', () => {
    it('should remove all bullet overrides', () => {
      const override1 = createMockOverride('bullet-1');
      const override2 = createMockOverride('bullet-2');
      const stateWithOverrides = {
        ...initialState,
        bulletOverrides: {
          'bullet-1': override1,
          'bullet-2': override2,
        },
      };

      const newState = builderReducer(stateWithOverrides, clearAllBulletOverrides());

      expect(Object.keys(newState.bulletOverrides)).toHaveLength(0);
    });
  });

  describe('resetBuilder', () => {
    it('should clear all bullet overrides on reset', () => {
      const override = createMockOverride('bullet-1');
      const stateWithOverrides = {
        ...initialState,
        bulletOverrides: { 'bullet-1': override },
      };

      const newState = builderReducer(stateWithOverrides, resetBuilder());

      expect(newState.bulletOverrides).toEqual({});
    });
  });

  describe('repeat-generation replacement', () => {
    it('should replace override when generating new rewrite for same bullet', () => {
      const originalOverride = createMockOverride('bullet-1');
      const stateWithOverride = {
        ...initialState,
        bulletOverrides: { 'bullet-1': originalOverride },
      };

      const newOverride = createMockOverride('bullet-1');
      newOverride.rewrittenText = 'New AI generation';
      newOverride.timestamp = Date.now() + 1000;

      const newState = builderReducer(stateWithOverride, setBulletOverride(newOverride));

      expect(newState.bulletOverrides['bullet-1'].rewrittenText).toBe('New AI generation');
      expect(Object.keys(newState.bulletOverrides)).toHaveLength(1);
    });
  });
});
