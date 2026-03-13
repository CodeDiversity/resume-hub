import { describe, it, expect } from 'vitest';
import reducer, {
  setResumes,
  addResume,
  updateResume,
  removeResume,
  setSelectedResume,
  setLoading,
  setError,
} from '@/features/resumes/resumesSlice';
import type { Resume } from '@/services/resumes';

const mockResume: Resume = {
  id: 'resume-1',
  name: 'Software Engineer Resume',
  selectedBullets: [],
  sections: [],
  isPublic: false,
  templateId: 'classic',
  themeColor: '#333333',
  fontFamily: 'Roboto',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
};

const mockResume2: Resume = {
  id: 'resume-2',
  name: 'Frontend Developer Resume',
  selectedBullets: [],
  sections: [],
  isPublic: false,
  templateId: 'modern',
  themeColor: '#333333',
  fontFamily: 'Roboto',
  createdAt: '2024-01-02T00:00:00Z',
  updatedAt: '2024-01-02T00:00:00Z',
};

describe('resumesSlice', () => {
  describe('reducers', () => {
    const initialState = {
      items: [],
      selected: null,
      isLoading: false,
      error: null,
    };

    it('should return the initial state', () => {
      expect(reducer(undefined, { type: 'unknown' })).toEqual(initialState);
    });

    it('should handle setResumes', () => {
      const resumes: Resume[] = [mockResume, mockResume2];
      const state = reducer(initialState, setResumes(resumes));
      expect(state.items).toEqual(resumes);
    });

    it('should handle addResume', () => {
      const state = reducer(initialState, addResume(mockResume));
      expect(state.items).toHaveLength(1);
      expect(state.items[0]).toEqual(mockResume);
    });

    it('should handle addResume adds to beginning', () => {
      const stateWithResume = reducer(initialState, addResume(mockResume));
      const state = reducer(stateWithResume, addResume(mockResume2));
      expect(state.items[0].id).toBe('resume-2');
      expect(state.items[1].id).toBe('resume-1');
    });

    it('should handle updateResume in items', () => {
      const stateWithResumes = reducer(initialState, setResumes([mockResume]));
      const updatedResume = { ...mockResume, name: 'Senior Developer Resume' };
      const state = reducer(stateWithResumes, updateResume(updatedResume));
      expect(state.items[0].name).toBe('Senior Developer Resume');
    });

    it('should handle updateResume as selected', () => {
      const stateWithSelected = { ...initialState, selected: mockResume };
      const updatedResume = { ...mockResume, name: 'Senior Developer Resume' };
      const state = reducer(stateWithSelected, updateResume(updatedResume));
      expect(state.selected?.name).toBe('Senior Developer Resume');
    });

    it('should handle removeResume from items', () => {
      const stateWithResumes = reducer(initialState, setResumes([mockResume, mockResume2]));
      const state = reducer(stateWithResumes, removeResume('resume-1'));
      expect(state.items).toHaveLength(1);
      expect(state.items[0].id).toBe('resume-2');
    });

    it('should handle removeResume clears selected', () => {
      const stateWithSelected = { ...initialState, selected: mockResume, items: [mockResume] };
      const state = reducer(stateWithSelected, removeResume('resume-1'));
      expect(state.selected).toBeNull();
    });

    it('should handle setSelectedResume', () => {
      const state = reducer(initialState, setSelectedResume(mockResume));
      expect(state.selected).toEqual(mockResume);
    });

    it('should handle setSelectedResume with null', () => {
      const stateWithSelected = { ...initialState, selected: mockResume };
      const state = reducer(stateWithSelected, setSelectedResume(null));
      expect(state.selected).toBeNull();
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
