import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Application } from '../../services/applications';

interface ApplicationsState {
  items: Application[];
  selected: Application | null;
  filters: {
    stage?: string;
  };
  isLoading: boolean;
  error: string | null;
}

const initialState: ApplicationsState = {
  items: [],
  selected: null,
  filters: {},
  isLoading: false,
  error: null,
};

const applicationsSlice = createSlice({
  name: 'applications',
  initialState,
  reducers: {
    setApplications: (state, action: PayloadAction<Application[]>) => {
      state.items = action.payload;
    },
    addApplication: (state, action: PayloadAction<Application>) => {
      state.items.unshift(action.payload);
    },
    updateApplication: (state, action: PayloadAction<Application>) => {
      const index = state.items.findIndex((app) => app.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
      if (state.selected?.id === action.payload.id) {
        state.selected = action.payload;
      }
    },
    removeApplication: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((app) => app.id !== action.payload);
      if (state.selected?.id === action.payload) {
        state.selected = null;
      }
    },
    setSelectedApplication: (state, action: PayloadAction<Application | null>) => {
      state.selected = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<ApplicationsState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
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
  setApplications,
  addApplication,
  updateApplication,
  removeApplication,
  setSelectedApplication,
  setFilters,
  setLoading,
  setError,
} = applicationsSlice.actions;
export default applicationsSlice.reducer;
