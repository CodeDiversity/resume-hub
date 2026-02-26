import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Job } from '../../services/jobs';

interface JobsState {
  list: Job[];
  selected: Job | null;
  filters: {
    search: string;
    remoteStatus?: string;
  };
  isLoading: boolean;
  error: string | null;
}

const initialState: JobsState = {
  list: [],
  selected: null,
  filters: {
    search: '',
  },
  isLoading: false,
  error: null,
};

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    setJobs: (state, action: PayloadAction<Job[]>) => {
      state.list = action.payload;
    },
    addJob: (state, action: PayloadAction<Job>) => {
      state.list.unshift(action.payload);
    },
    updateJob: (state, action: PayloadAction<Job>) => {
      const index = state.list.findIndex((job) => job.id === action.payload.id);
      if (index !== -1) {
        state.list[index] = action.payload;
      }
      if (state.selected?.id === action.payload.id) {
        state.selected = action.payload;
      }
    },
    removeJob: (state, action: PayloadAction<string>) => {
      state.list = state.list.filter((job) => job.id !== action.payload);
      if (state.selected?.id === action.payload) {
        state.selected = null;
      }
    },
    setSelectedJob: (state, action: PayloadAction<Job | null>) => {
      state.selected = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<JobsState['filters']>>) => {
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
  setJobs,
  addJob,
  updateJob,
  removeJob,
  setSelectedJob,
  setFilters,
  setLoading,
  setError,
} = jobsSlice.actions;
export default jobsSlice.reducer;
