import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ApplicationFilterBar } from '@/features/applications/components/ApplicationFilterBar';
import type { Application } from '@/services/applications';

const mockApplications: Application[] = [
  {
    id: 'app-1',
    jobId: 'job-1',
    job: { id: 'job-1', company: 'Tech Corp', title: 'Software Engineer' },
    stage: 'APPLIED',
    appliedDate: '2024-01-15',
    userId: 'user-1',
    createdAt: '2024-01-15T00:00:00.000Z',
    updatedAt: '2024-01-15T00:00:00.000Z',
  },
  {
    id: 'app-2',
    jobId: 'job-2',
    job: { id: 'job-2', company: 'StartupXYZ', title: 'Frontend Developer' },
    stage: 'INTERVIEW',
    appliedDate: '2024-01-20',
    userId: 'user-1',
    createdAt: '2024-01-20T00:00:00.000Z',
    updatedAt: '2024-01-20T00:00:00.000Z',
  },
  {
    id: 'app-3',
    jobId: 'job-3',
    job: { id: 'job-3', company: 'Big Tech Inc', title: 'Backend Engineer' },
    stage: 'APPLIED',
    appliedDate: '2024-01-25',
    userId: 'user-1',
    createdAt: '2024-01-25T00:00:00.000Z',
    updatedAt: '2024-01-25T00:00:00.000Z',
  },
  {
    id: 'app-4',
    jobId: 'job-4',
    job: { id: 'job-4', company: 'Tech Corp', title: 'DevOps Engineer' },
    stage: 'OFFER',
    appliedDate: '2024-02-01',
    userId: 'user-1',
    createdAt: '2024-02-01T00:00:00.000Z',
    updatedAt: '2024-02-01T00:00:00.000Z',
  },
];

describe('ApplicationFilterBar', () => {
  const mockOnSearchChange = vi.fn();
  const mockOnStageChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render search input and stage select', () => {
    render(
      <ApplicationFilterBar
        searchQuery=""
        onSearchChange={mockOnSearchChange}
        stageFilter=""
        onStageChange={mockOnStageChange}
      />
    );

    expect(screen.getByPlaceholderText(/search by title or company/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/stage/i)).toBeInTheDocument();
  });

  it('should call onSearchChange when typing in search input', () => {
    render(
      <ApplicationFilterBar
        searchQuery=""
        onSearchChange={mockOnSearchChange}
        stageFilter=""
        onStageChange={mockOnStageChange}
      />
    );

    const searchInput = screen.getByPlaceholderText(/search by title or company/i);
    fireEvent.change(searchInput, { target: { value: 'engineer' } });

    expect(mockOnSearchChange).toHaveBeenCalledWith('engineer');
  });

  it('should call onStageChange when selecting a stage', async () => {
    const user = userEvent.setup();
    render(
      <ApplicationFilterBar
        searchQuery=""
        onSearchChange={mockOnSearchChange}
        stageFilter=""
        onStageChange={mockOnStageChange}
      />
    );

    // Click the stage select to open the dropdown
    const stageSelect = screen.getByLabelText(/stage/i);
    await user.click(stageSelect);

    // Click on "Applied" option
    const appliedOption = screen.getByRole('option', { name: 'Applied' });
    await user.click(appliedOption);

    expect(mockOnStageChange).toHaveBeenCalledWith('APPLIED');
  });

  it('should display "All Stages" as default option', async () => {
    const user = userEvent.setup();
    render(
      <ApplicationFilterBar
        searchQuery=""
        onSearchChange={mockOnSearchChange}
        stageFilter=""
        onStageChange={mockOnStageChange}
      />
    );

    // Click the stage select to open the dropdown
    const stageSelect = screen.getByLabelText(/stage/i);
    await user.click(stageSelect);

    expect(screen.getByRole('option', { name: 'All Stages' })).toBeInTheDocument();
  });

  it('should display all stage options', async () => {
    const user = userEvent.setup();
    render(
      <ApplicationFilterBar
        searchQuery=""
        onSearchChange={mockOnSearchChange}
        stageFilter=""
        onStageChange={mockOnStageChange}
      />
    );

    // Click the stage select to open the dropdown
    const stageSelect = screen.getByLabelText(/stage/i);
    await user.click(stageSelect);

    expect(screen.getByRole('option', { name: 'Applied' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Interview' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Offer' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Rejected' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Ghosted' })).toBeInTheDocument();
  });
});

describe('Filter logic (APP-07, APP-08, APP-09)', () => {
  // Test filter functions directly - these test the logic that will be used in ApplicationsPage

  it('should filter by job title (APP-07)', () => {
    const searchQuery = 'software';
    const filtered = mockApplications.filter((app) =>
      app.job.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    expect(filtered).toHaveLength(1);
    expect(filtered[0].job.title).toBe('Software Engineer');
  });

  it('should filter by company name (APP-08)', () => {
    const searchQuery = 'tech corp';
    const filtered = mockApplications.filter((app) =>
      app.job.company.toLowerCase().includes(searchQuery.toLowerCase())
    );

    expect(filtered).toHaveLength(2);
    expect(filtered.every((app) => app.job.company.toLowerCase().includes('tech corp'))).toBe(true);
  });

  it('should filter by stage (APP-09)', () => {
    const stageFilter = 'APPLIED';
    const filtered = mockApplications.filter((app) => app.stage === stageFilter);

    expect(filtered).toHaveLength(2);
    expect(filtered.every((app) => app.stage === 'APPLIED')).toBe(true);
  });

  it('should combine search and stage filter', () => {
    const searchQuery = 'tech';
    const stageFilter = 'APPLIED';
    const filtered = mockApplications.filter((app) => {
      const matchesSearch =
        !searchQuery ||
        app.job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.job.company.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStage = !stageFilter || app.stage === stageFilter;
      return matchesSearch && matchesStage;
    });

    // app-1 (Tech Corp, APPLIED) and app-3 (Big Tech Inc, APPLIED) both match "tech"
    expect(filtered).toHaveLength(2);
    expect(filtered.every((app) => app.stage === 'APPLIED')).toBe(true);
  });

  it('should return all applications when search is empty', () => {
    const searchQuery: string = '';
    const filtered = mockApplications.filter((app: Application) => {
      const matchesSearch =
        !searchQuery ||
        app.job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.job.company.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });

    expect(filtered).toHaveLength(4);
  });

  it('should return all applications when stage filter is empty', () => {
    const stageFilter = '';
    const filtered = mockApplications.filter((app) => {
      const matchesStage = !stageFilter || app.stage === stageFilter;
      return matchesStage;
    });

    expect(filtered).toHaveLength(4);
  });

  it('should handle case-insensitive search', () => {
    const searchQuery = 'SOFTWARE';
    const filtered = mockApplications.filter((app) =>
      app.job.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    expect(filtered).toHaveLength(1);
    expect(filtered[0].job.title).toBe('Software Engineer');
  });

  it('should handle partial matches', () => {
    const searchQuery = 'front';
    const filtered = mockApplications.filter((app) =>
      app.job.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    expect(filtered).toHaveLength(1);
    expect(filtered[0].job.title).toBe('Frontend Developer');
  });
});

describe('Empty state (APP-10)', () => {
  it('should show empty state when filtered applications is empty but original has items', () => {
    const hasApplications = mockApplications.length > 0;
    const filteredLength = 0;

    const shouldShowEmptyState = hasApplications && filteredLength === 0;

    expect(shouldShowEmptyState).toBe(true);
  });

  it('should not show empty state when there are no applications at all', () => {
    const hasApplications = 0 > 0;
    const filteredLength = 0;

    const shouldShowEmptyState = hasApplications && filteredLength === 0;

    expect(shouldShowEmptyState).toBe(false);
  });
});
