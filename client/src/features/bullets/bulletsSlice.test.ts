import { describe, it, expect } from 'vitest';
import reducer, {
  setBullets,
  addBullet,
  updateBullet,
  removeBullet,
  setSelectedBullet,
  setTemplates,
  setLoading,
  setError,
} from '@/features/bullets/bulletsSlice';
import type { Bullet, BulletTemplate } from '@/services/bullets';

const mockBullet: Bullet = {
  id: 'bullet-1',
  text: 'Led development team',
  strength: 3,
  userId: 'user-1',
  tags: [],
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
};

const mockBullet2: Bullet = {
  id: 'bullet-2',
  text: 'Built REST APIs',
  strength: 2,
  userId: 'user-1',
  tags: [],
  createdAt: '2024-01-02T00:00:00Z',
  updatedAt: '2024-01-02T00:00:00Z',
};

const mockTemplate: BulletTemplate = {
  id: 'template-1',
  name: 'Develop Technology Apps',
  category: 'technical',
  actionPrompt: 'Create an action',
  resultPrompt: 'Create a result',
  metricsPrompt: 'Add metrics',
  createdAt: '2024-01-01T00:00:00Z',
};

describe('bulletsSlice', () => {
  describe('reducers', () => {
    const initialState = {
      items: [],
      templates: [],
      selected: null,
      isLoading: false,
      error: null,
    };

    it('should return the initial state', () => {
      expect(reducer(undefined, { type: 'unknown' })).toEqual(initialState);
    });

    it('should handle setBullets', () => {
      const bullets: Bullet[] = [mockBullet, mockBullet2];
      const state = reducer(initialState, setBullets(bullets));
      expect(state.items).toEqual(bullets);
    });

    it('should handle addBullet', () => {
      const state = reducer(initialState, addBullet(mockBullet));
      expect(state.items).toHaveLength(1);
      expect(state.items[0]).toEqual(mockBullet);
    });

    it('should handle addBullet adds to beginning', () => {
      const stateWithBullet = reducer(initialState, addBullet(mockBullet));
      const state = reducer(stateWithBullet, addBullet(mockBullet2));
      expect(state.items[0].id).toBe('bullet-2');
      expect(state.items[1].id).toBe('bullet-1');
    });

    it('should handle updateBullet in items', () => {
      const stateWithBullets = reducer(initialState, setBullets([mockBullet]));
      const updatedBullet = { ...mockBullet, text: 'Led engineering team' };
      const state = reducer(stateWithBullets, updateBullet(updatedBullet));
      expect(state.items[0].text).toBe('Led engineering team');
    });

    it('should handle updateBullet as selected', () => {
      const stateWithSelected = { ...initialState, selected: mockBullet };
      const updatedBullet = { ...mockBullet, text: 'Led engineering team' };
      const state = reducer(stateWithSelected, updateBullet(updatedBullet));
      expect(state.selected?.text).toBe('Led engineering team');
    });

    it('should handle removeBullet from items', () => {
      const stateWithBullets = reducer(initialState, setBullets([mockBullet, mockBullet2]));
      const state = reducer(stateWithBullets, removeBullet('bullet-1'));
      expect(state.items).toHaveLength(1);
      expect(state.items[0].id).toBe('bullet-2');
    });

    it('should handle removeBullet clears selected', () => {
      const stateWithSelected = { ...initialState, selected: mockBullet, items: [mockBullet] };
      const state = reducer(stateWithSelected, removeBullet('bullet-1'));
      expect(state.selected).toBeNull();
    });

    it('should handle setSelectedBullet', () => {
      const state = reducer(initialState, setSelectedBullet(mockBullet));
      expect(state.selected).toEqual(mockBullet);
    });

    it('should handle setSelectedBullet with null', () => {
      const stateWithSelected = { ...initialState, selected: mockBullet };
      const state = reducer(stateWithSelected, setSelectedBullet(null));
      expect(state.selected).toBeNull();
    });

    it('should handle setTemplates', () => {
      const templates: BulletTemplate[] = [mockTemplate];
      const state = reducer(initialState, setTemplates(templates));
      expect(state.templates).toEqual(templates);
    });

    it('should handle setLoading', () => {
      const state = reducer(initialState, setLoading(true));
      expect(state.isLoading).toBe(true);
    });

    it('should handle setError', () => {
      const state = reducer(initialState, setError('Error message'));
      expect(state.error).toBe('Error message');
    });

    it('should handle setError clears error', () => {
      const stateWithError = { ...initialState, error: 'Error message' };
      const state = reducer(stateWithError, setError(null));
      expect(state.error).toBeNull();
    });
  });
});
