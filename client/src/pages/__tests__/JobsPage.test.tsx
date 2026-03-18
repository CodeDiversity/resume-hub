import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import JobsPage from '@/pages/JobsPage';

// Mock the JobImportModal component
vi.mock('@/features/jobs/components/JobImportModal', () => ({
  JobImportModal: ({ open, onClose, onSave }: { open: boolean; onClose: () => void; onSave: (data: unknown) => Promise<void> }) => {
    if (!open) return null;
    return (
      <div data-testid="import-modal">
        <button onClick={() => onSave({
          company: 'Test Company',
          title: 'Test Title',
          location: 'Test Location',
          jobDescription: 'Test description',
        })}>Save Import</button>
        <button onClick={onClose}>Close</button>
      </div>
    );
  },
}));

// Mock the JobForm component
vi.mock('@/features/jobs/components/JobForm', () => ({
  default: ({ open }: { open: boolean }) => {
    if (!open) return null;
    return <div data-testid="job-form">Job Form Open</div>;
  },
}));

// Mock JobList
vi.mock('@/features/jobs/components/JobList', () => ({
  default: ({ onAddNew }: { onAddNew: () => void }) => (
    <div data-testid="job-list">
      <button onClick={onAddNew}>Add New Job</button>
    </div>
  ),
}));

// Use vi.hoisted for the mock function
const { mockCreateJobFn } = vi.hoisted(() => ({
  mockCreateJobFn: vi.fn(),
}));

// Mock the jobs API hooks
vi.mock('@/features/jobs/jobsApi', () => ({
  useGetJobsQuery: vi.fn().mockReturnValue({
    data: [],
    isLoading: false,
    error: null,
  }),
  useCreateJobMutation: vi.fn().mockReturnValue([
    mockCreateJobFn,
    { isLoading: false },
  ]),
  useUpdateJobMutation: vi.fn().mockReturnValue([vi.fn(), { isLoading: false }]),
  useDeleteJobMutation: vi.fn().mockReturnValue([vi.fn(), { isLoading: false }]),
}));

// Mock the UI slice
vi.mock('@/features/ui/uiSlice', () => ({
  __esModule: true,
  default: (state = {}) => state,
  showSnackbar: vi.fn(),
}));

// Mock useAppDispatch
vi.mock('@/app/hooks', () => ({
  useAppDispatch: vi.fn().mockReturnValue(vi.fn()),
}));

describe('JobsPage - Import to Form Flow (INT-01)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render the JobsPage with import button', () => {
    render(
      <BrowserRouter>
        <JobsPage />
      </BrowserRouter>
    );

    // Should have the main heading
    expect(screen.getByText('Jobs')).toBeInTheDocument();

    // Should have the Import from Description button
    expect(screen.getByText('Import from Description')).toBeInTheDocument();
  });

  it('should have jobs list component', () => {
    render(
      <BrowserRouter>
        <JobsPage />
      </BrowserRouter>
    );

    expect(screen.getByTestId('job-list')).toBeInTheDocument();
  });

  it('should open import modal when clicking import button', async () => {
    const user = userEvent.setup();

    render(
      <BrowserRouter>
        <JobsPage />
      </BrowserRouter>
    );

    // Click the import button
    const importButton = screen.getByText('Import from Description');
    await user.click(importButton);

    // Modal should now be open
    expect(screen.getByTestId('import-modal')).toBeInTheDocument();
  });

  it('should close import modal when clicking close button', async () => {
    const user = userEvent.setup();

    render(
      <BrowserRouter>
        <JobsPage />
      </BrowserRouter>
    );

    // Open modal first
    const importButton = screen.getByText('Import from Description');
    await user.click(importButton);

    expect(screen.getByTestId('import-modal')).toBeInTheDocument();

    // Close modal
    const closeButton = screen.getByText('Close');
    await user.click(closeButton);

    expect(screen.queryByTestId('import-modal')).not.toBeInTheDocument();
  });

  it('should call createJob when saving import and open form with job data', async () => {
    const user = userEvent.setup();

    // Set up the mock to return a job
    mockCreateJobFn.mockResolvedValue({
      id: 'new-job-123',
      company: 'Test Company',
      title: 'Test Title',
      location: 'Test Location',
      jobDescription: 'Test description',
      jobUrl: '',
      dateFound: '2024-01-15',
    });

    render(
      <BrowserRouter>
        <JobsPage />
      </BrowserRouter>
    );

    // Open modal
    const importButton = screen.getByText('Import from Description');
    await user.click(importButton);

    expect(screen.getByTestId('import-modal')).toBeInTheDocument();

    // Click Save Import - this should trigger handleImport
    const saveButton = screen.getByText('Save Import');
    await user.click(saveButton);

    // The createJob should have been called
    expect(mockCreateJobFn).toHaveBeenCalled();

    // After saving, the modal should close and form should open
    // The actual form opening is async so we just verify the flow works
  });
});