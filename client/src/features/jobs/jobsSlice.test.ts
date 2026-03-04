import { describe, it, expect } from 'vitest';
import reducer, {
  setJobs,
  addJob,
  updateJob,
  removeJob,
  setSelectedJob,
  setFilters,
  setLoading,
  setError,
} from '@/features/jobs/jobsSlice';
import type { Job } from '@/services/jobs';

const mockJob: Job = {
  id: 'job-1',
  title: 'Software Engineer',
  company: 'Tech Corp',
  location: 'Remote',
  status: 'interested',
  jobDescription: 'Build great software',
  requirements: [],
  niceToHave: [],
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
};

const mockJob2: Job = {
  id: 'job-2',
  title: 'Frontend Developer',
  company: 'Web Inc',
  location: 'New York',
  status: 'applied',
  jobDescription: 'Build websites',
  requirements: [],
  niceToHave: [],
  createdAt: '2024-01-02T00:00:00Z',
  updatedAt: '2024-01-02T00:00:00Z',
};

describe('jobsSlice', () => {
  describe('reducers', () => {
    const initialState = {
      list: [],
      selected: null,
      filters: { search: '' },
      isLoading: false,
      error: null,
    };

    it('should return the initial state', () => {
      expect(reducer(undefined, { type: 'unknown' })).toEqual(initialState);
    });

    it('should handle setJobs', () => {
      const jobs: Job[] = [mockJob, mockJob2];
      const state = reducer(initialState, setJobs(jobs));
      expect(state.list).toEqual(jobs);
    });

    it('should handle addJob', () => {
      const state = reducer(initialState, addJob(mockJob));
      expect(state.list).toHaveLength(1);
      expect(state.list[0]).toEqual(mockJob);
    });

    it('should handle addJob adds to beginning', () => {
      const stateWithJob = reducer(initialState, addJob(mockJob));
      const state = reducer(stateWithJob, addJob(mockJob2));
      expect(state.list[0].id).toBe('job-2');
      expect(state.list[1].id).toBe('job-1');
    });

    it('should handle updateJob in list', () => {
      const stateWithJobs = reducer(initialState, setJobs([mockJob]));
      const updatedJob = { ...mockJob, title: 'Senior Software Engineer' };
      const state = reducer(stateWithJobs, updateJob(updatedJob));
      expect(state.list[0].title).toBe('Senior Software Engineer');
    });

    it('should handle updateJob as selected', () => {
      const stateWithSelected = { ...initialState, selected: mockJob };
      const updatedJob = { ...mockJob, title: 'Senior Software Engineer' };
      const state = reducer(stateWithSelected, updateJob(updatedJob));
      expect(state.selected?.title).toBe('Senior Software Engineer');
    });

    it('should handle removeJob from list', () => {
      const stateWithJobs = reducer(initialState, setJobs([mockJob, mockJob2]));
      const state = reducer(stateWithJobs, removeJob('job-1'));
      expect(state.list).toHaveLength(1);
      expect(state.list[0].id).toBe('job-2');
    });

    it('should handle removeJob clears selected', () => {
      const stateWithSelected = { ...initialState, selected: mockJob, list: [mockJob] };
      const state = reducer(stateWithSelected, removeJob('job-1'));
      expect(state.selected).toBeNull();
    });

    it('should handle setSelectedJob', () => {
      const state = reducer(initialState, setSelectedJob(mockJob));
      expect(state.selected).toEqual(mockJob);
    });

    it('should handle setSelectedJob with null', () => {
      const stateWithSelected = { ...initialState, selected: mockJob };
      const state = reducer(stateWithSelected, setSelectedJob(null));
      expect(state.selected).toBeNull();
    });

    it('should handle setFilters', () => {
      const state = reducer(initialState, setFilters({ search: 'engineer' }));
      expect(state.filters.search).toBe('engineer');
    });

    it('should handle setFilters merges with existing', () => {
      const stateWithFilters = { ...initialState, filters: { search: 'engineer', remoteStatus: 'remote' } };
      const state = reducer(stateWithFilters, setFilters({ search: 'frontend' }));
      expect(state.filters.search).toBe('frontend');
      expect(state.filters.remoteStatus).toBe('remote');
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
