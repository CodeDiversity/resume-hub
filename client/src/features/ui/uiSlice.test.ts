import { describe, it, expect } from 'vitest';
import reducer, {
  toggleSidebar,
  setSidebarOpen,
  openModal,
  closeModal,
  setGlobalLoading,
  showSnackbar,
  hideSnackbar,
} from '@/features/ui/uiSlice';

describe('uiSlice', () => {
  describe('reducers', () => {
    const initialState = {
      isSidebarOpen: true,
      activeModal: null,
      globalLoading: false,
      snackbar: {
        open: false,
        message: '',
        severity: 'info' as const,
        autoHideDuration: 6000,
      },
    };

    it('should return the initial state', () => {
      expect(reducer(undefined, { type: 'unknown' })).toEqual(initialState);
    });

    it('should handle toggleSidebar', () => {
      const state = reducer(initialState, toggleSidebar());
      expect(state.isSidebarOpen).toBe(false);
    });

    it('should handle toggleSidebar toggles back', () => {
      const stateWithClosedSidebar = { ...initialState, isSidebarOpen: false };
      const state = reducer(stateWithClosedSidebar, toggleSidebar());
      expect(state.isSidebarOpen).toBe(true);
    });

    it('should handle setSidebarOpen with true', () => {
      const state = reducer(initialState, setSidebarOpen(true));
      expect(state.isSidebarOpen).toBe(true);
    });

    it('should handle setSidebarOpen with false', () => {
      const state = reducer(initialState, setSidebarOpen(false));
      expect(state.isSidebarOpen).toBe(false);
    });

    it('should handle openModal', () => {
      const state = reducer(initialState, openModal('createJob'));
      expect(state.activeModal).toBe('createJob');
    });

    it('should handle openModal replaces existing modal', () => {
      const stateWithModal = { ...initialState, activeModal: 'editJob' };
      const state = reducer(stateWithModal, openModal('createJob'));
      expect(state.activeModal).toBe('createJob');
    });

    it('should handle closeModal', () => {
      const stateWithModal = { ...initialState, activeModal: 'createJob' };
      const state = reducer(stateWithModal, closeModal());
      expect(state.activeModal).toBeNull();
    });

    it('should handle setGlobalLoading with true', () => {
      const state = reducer(initialState, setGlobalLoading(true));
      expect(state.globalLoading).toBe(true);
    });

    it('should handle setGlobalLoading with false', () => {
      const stateWithLoading = { ...initialState, globalLoading: true };
      const state = reducer(stateWithLoading, setGlobalLoading(false));
      expect(state.globalLoading).toBe(false);
    });

    it('should handle showSnackbar with default severity', () => {
      const state = reducer(initialState, showSnackbar({ message: 'Success!' }));
      expect(state.snackbar.open).toBe(true);
      expect(state.snackbar.message).toBe('Success!');
      expect(state.snackbar.severity).toBe('info');
    });

    it('should handle showSnackbar with custom severity', () => {
      const state = reducer(initialState, showSnackbar({ message: 'Error!', severity: 'error' }));
      expect(state.snackbar.open).toBe(true);
      expect(state.snackbar.message).toBe('Error!');
      expect(state.snackbar.severity).toBe('error');
    });

    it('should handle showSnackbar with warning severity', () => {
      const state = reducer(initialState, showSnackbar({ message: 'Warning!', severity: 'warning' }));
      expect(state.snackbar.severity).toBe('warning');
    });

    it('should handle showSnackbar with success severity', () => {
      const state = reducer(initialState, showSnackbar({ message: 'Done!', severity: 'success' }));
      expect(state.snackbar.severity).toBe('success');
    });

    it('should handle hideSnackbar', () => {
      const stateWithSnackbar = {
        ...initialState,
        snackbar: {
          open: true,
          message: 'Error!',
          severity: 'error' as const,
          autoHideDuration: 6000,
        },
      };
      const state = reducer(stateWithSnackbar, hideSnackbar());
      expect(state.snackbar.open).toBe(false);
      // Note: hideSnackbar only sets open to false, doesn't clear message
    });
  });
});
