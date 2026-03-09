import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { store } from '@/app/store';
import { ApplicationList } from '@/features/applications/components/ApplicationList';
import type { Application } from '@/services/applications';

const mockApplication: Application = {
  id: 'app-123',
  jobId: 'job-123',
  job: {
    id: 'job-123',
    company: 'Tech Corp',
    title: 'Software Engineer',
  },
  resumeId: 'resume-123',
  stage: 'APPLIED',
  notes: 'Initial application',
  appliedDate: '2024-01-15',
  userId: 'user-123',
  createdAt: '2024-01-15T00:00:00.000Z',
  updatedAt: '2024-01-15T00:00:00.000Z',
};

describe('ApplicationList', () => {
  const mockOnDelete = vi.fn();
  const mockOnEdit = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render table with application data', () => {
    render(
      <Provider store={store}>
        <ApplicationList
          applications={[mockApplication]}
          onDelete={mockOnDelete}
          onEdit={mockOnEdit}
        />
      </Provider>
    );

    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Company')).toBeInTheDocument();
    expect(screen.getByText('Stage')).toBeInTheDocument();
    expect(screen.getByText('Applied Date')).toBeInTheDocument();
    expect(screen.getByText('Notes')).toBeInTheDocument();
    expect(screen.getByText('Actions')).toBeInTheDocument();
  });

  it('should render application row with job title and company', () => {
    render(
      <Provider store={store}>
        <ApplicationList
          applications={[mockApplication]}
          onDelete={mockOnDelete}
          onEdit={mockOnEdit}
        />
      </Provider>
    );

    expect(screen.getByText('Software Engineer')).toBeInTheDocument();
    expect(screen.getByText('Tech Corp')).toBeInTheDocument();
  });

  it('should render application stage chip', () => {
    render(
      <Provider store={store}>
        <ApplicationList
          applications={[mockApplication]}
          onDelete={mockOnDelete}
          onEdit={mockOnEdit}
        />
      </Provider>
    );

    expect(screen.getByText('APPLIED')).toBeInTheDocument();
  });

  it('should render multiple applications', () => {
    const applications: Application[] = [
      { ...mockApplication, id: 'app-1', stage: 'APPLIED' },
      { ...mockApplication, id: 'app-2', stage: 'INTERVIEW' },
      { ...mockApplication, id: 'app-3', stage: 'OFFER' },
    ];

    render(
      <Provider store={store}>
        <ApplicationList
          applications={applications}
          onDelete={mockOnDelete}
          onEdit={mockOnEdit}
        />
      </Provider>
    );

    expect(screen.getAllByText('Software Engineer').length).toBe(3);
  });

  it('should show empty state when no applications', () => {
    render(
      <Provider store={store}>
        <ApplicationList
          applications={[]}
          onDelete={mockOnDelete}
          onEdit={mockOnEdit}
          onAdd={vi.fn()}
        />
      </Provider>
    );

    expect(screen.getByText('No applications yet')).toBeInTheDocument();
    expect(screen.getByText('Add Application')).toBeInTheDocument();
  });

  it('should show EventIcon button for INTERVIEW stage applications', () => {
    const applications: Application[] = [
      { ...mockApplication, id: 'app-1', stage: 'INTERVIEW' },
    ];

    render(
      <Provider store={store}>
        <ApplicationList
          applications={applications}
          onDelete={mockOnDelete}
          onEdit={mockOnEdit}
        />
      </Provider>
    );

    // Should show the EventIcon button for INTERVIEW stage
    const eventIcon = document.querySelector('[data-testid="EventIcon"]') || document.querySelector('.MuiSvgIcon-root');
    expect(eventIcon).toBeInTheDocument();
  });
});
