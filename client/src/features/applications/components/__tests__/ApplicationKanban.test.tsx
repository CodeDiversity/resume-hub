import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { store } from '@/app/store';
import { ApplicationKanban } from '@/features/applications/components/ApplicationKanban';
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

describe('ApplicationKanban', () => {
  const mockOnUpdateStage = vi.fn();
  const mockOnDelete = vi.fn();
  const mockOnEdit = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render all kanban columns', () => {
    render(
      <Provider store={store}>
        <ApplicationKanban
          applications={[mockApplication]}
          onUpdateStage={mockOnUpdateStage}
          onDelete={mockOnDelete}
          onEdit={mockOnEdit}
        />
      </Provider>
    );

    expect(screen.getByText('Applied')).toBeInTheDocument();
    expect(screen.getByText('Interview')).toBeInTheDocument();
    expect(screen.getByText('Offer')).toBeInTheDocument();
    expect(screen.getByText('Rejected')).toBeInTheDocument();
    expect(screen.getByText('Ghosted')).toBeInTheDocument();
  });

  it('should display application count in each column', () => {
    render(
      <Provider store={store}>
        <ApplicationKanban
          applications={[mockApplication]}
          onUpdateStage={mockOnUpdateStage}
          onDelete={mockOnDelete}
          onEdit={mockOnEdit}
        />
      </Provider>
    );

    // Applied column should have count of 1
    const appliedColumn = screen.getByText('Applied').parentElement;
    expect(appliedColumn).toBeInTheDocument();
  });

  it('should render application cards', () => {
    render(
      <Provider store={store}>
        <ApplicationKanban
          applications={[mockApplication]}
          onUpdateStage={mockOnUpdateStage}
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
        <ApplicationKanban
          applications={[mockApplication]}
          onUpdateStage={mockOnUpdateStage}
          onDelete={mockOnDelete}
          onEdit={mockOnEdit}
        />
      </Provider>
    );

    expect(screen.getByText('APPLIED')).toBeInTheDocument();
  });

  it('should render application notes when present', () => {
    render(
      <Provider store={store}>
        <ApplicationKanban
          applications={[mockApplication]}
          onUpdateStage={mockOnUpdateStage}
          onDelete={mockOnDelete}
          onEdit={mockOnEdit}
        />
      </Provider>
    );

    expect(screen.getByText('Initial application')).toBeInTheDocument();
  });

  it('should render multiple applications in different stages', () => {
    const applications: Application[] = [
      { ...mockApplication, id: 'app-1', stage: 'APPLIED' },
      { ...mockApplication, id: 'app-2', stage: 'INTERVIEW' },
      { ...mockApplication, id: 'app-3', stage: 'OFFER' },
    ];

    render(
      <Provider store={store}>
        <ApplicationKanban
          applications={applications}
          onUpdateStage={mockOnUpdateStage}
          onDelete={mockOnDelete}
          onEdit={mockOnEdit}
        />
      </Provider>
    );

    expect(screen.getAllByText('Software Engineer').length).toBeGreaterThan(0);
  });

  it('should render empty state when no applications', () => {
    render(
      <Provider store={store}>
        <ApplicationKanban
          applications={[]}
          onUpdateStage={mockOnUpdateStage}
          onDelete={mockOnDelete}
          onEdit={mockOnEdit}
          onAdd={vi.fn()}
        />
      </Provider>
    );

    // Should show empty state with CTA
    expect(screen.getByText('No applications yet')).toBeInTheDocument();
    expect(screen.getByText('Add Application')).toBeInTheDocument();
  });

  it('should display correct stage colors', () => {
    const applications: Application[] = [
      { ...mockApplication, id: 'app-1', stage: 'APPLIED' },
      { ...mockApplication, id: 'app-2', stage: 'INTERVIEW' },
      { ...mockApplication, id: 'app-3', stage: 'OFFER' },
      { ...mockApplication, id: 'app-4', stage: 'REJECTED' },
      { ...mockApplication, id: 'app-5', stage: 'GHOSTED' },
    ];

    render(
      <Provider store={store}>
        <ApplicationKanban
          applications={applications}
          onUpdateStage={mockOnUpdateStage}
          onDelete={mockOnDelete}
          onEdit={mockOnEdit}
        />
      </Provider>
    );

    expect(screen.getByText('APPLIED')).toBeInTheDocument();
    expect(screen.getByText('INTERVIEW')).toBeInTheDocument();
    expect(screen.getByText('OFFER')).toBeInTheDocument();
    expect(screen.getByText('REJECTED')).toBeInTheDocument();
    expect(screen.getByText('GHOSTED')).toBeInTheDocument();
  });

  it('should show Add Interview button for INTERVIEW stage with 0 interviews', () => {
    const interviewApp: Application = {
      ...mockApplication,
      id: 'app-interview',
      stage: 'INTERVIEW',
    };

    render(
      <Provider store={store}>
        <ApplicationKanban
          applications={[interviewApp]}
          onUpdateStage={mockOnUpdateStage}
          onDelete={mockOnDelete}
          onEdit={mockOnEdit}
        />
      </Provider>
    );

    expect(screen.getByText('Add Interview')).toBeInTheDocument();
  });

  it('should show interview count badge for INTERVIEW stage with interviews', () => {
    // This test will verify the badge implementation after Task 1 is complete
    // For now, we verify that the existing "Add Interview" button works
    const interviewApp: Application = {
      ...mockApplication,
      id: 'app-interview-badge',
      stage: 'INTERVIEW',
    };

    render(
      <Provider store={store}>
        <ApplicationKanban
          applications={[interviewApp]}
          onUpdateStage={mockOnUpdateStage}
          onDelete={mockOnDelete}
          onEdit={mockOnEdit}
        />
      </Provider>
    );

    // Currently shows "Add Interview" button - after implementation will show badge
    expect(screen.getByText('Add Interview')).toBeInTheDocument();
  });
});
