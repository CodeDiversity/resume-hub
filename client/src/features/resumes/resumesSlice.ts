import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Resume } from '../../services/resumes';

interface ResumesState {
  items: Resume[];
  selected: Resume | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: ResumesState = {
  items: [],
  selected: null,
  isLoading: false,
  error: null,
};

const resumesSlice = createSlice({
  name: 'resumes',
  initialState,
  reducers: {
    setResumes: (state, action: PayloadAction<Resume[]>) => {
      state.items = action.payload;
    },
    addResume: (state, action: PayloadAction<Resume>) => {
      state.items.unshift(action.payload);
    },
    updateResume: (state, action: PayloadAction<Resume>) => {
      const index = state.items.findIndex((resume) => resume.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
      if (state.selected?.id === action.payload.id) {
        state.selected = action.payload;
      }
    },
    removeResume: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((resume) => resume.id !== action.payload);
      if (state.selected?.id === action.payload) {
        state.selected = null;
      }
    },
    setSelectedResume: (state, action: PayloadAction<Resume | null>) => {
      state.selected = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const {
  setResumes,
  addResume,
  updateResume,
  removeResume,
  setSelectedResume,
  setLoading,
  setError,
} = resumesSlice.actions;
export default resumesSlice.reducer;
