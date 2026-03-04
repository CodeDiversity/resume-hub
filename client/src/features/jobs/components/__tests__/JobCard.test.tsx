import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import JobCard from '@/features/jobs/components/JobCard';
import type { Job } from '@/services/jobs';

const mockJob: Job = {
  id: 'job-123',
  company: 'Tech Corp',
  title: 'Software Engineer',
  location: 'San Francisco',
  remoteStatus: 'REMOTE',
  jobDescription: 'Looking for a React developer with TypeScript experience',
  jobUrl: 'https://example.com/job',
  dateFound: '2024-01-15',
  userId: 'user-123',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

describe('JobCard', () => {
  const mockOnEdit = vi.fn();
  const mockOnDelete = vi.fn();
  const mockOnView = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render job title', () => {
    render(<JobCard job={mockJob} onEdit={mockOnEdit} onDelete={mockOnDelete} onView={mockOnView} />);

    expect(screen.getByText('Software Engineer')).toBeInTheDocument();
  });

  it('should render company name', () => {
    render(<JobCard job={mockJob} onEdit={mockOnEdit} onDelete={mockOnDelete} onView={mockOnView} />);

    expect(screen.getByText('Tech Corp')).toBeInTheDocument();
  });

  it('should render location', () => {
    render(<JobCard job={mockJob} onEdit={mockOnEdit} onDelete={mockOnDelete} onView={mockOnView} />);

    expect(screen.getByText('San Francisco')).toBeInTheDocument();
  });

  it('should render remote status chip', () => {
    render(<JobCard job={mockJob} onEdit={mockOnEdit} onDelete={mockOnDelete} onView={mockOnView} />);

    expect(screen.getByText('REMOTE')).toBeInTheDocument();
  });

  it('should render job description preview', () => {
    render(<JobCard job={mockJob} onEdit={mockOnEdit} onDelete={mockOnDelete} onView={mockOnView} />);

    expect(screen.getByText(/Looking for a React developer/)).toBeInTheDocument();
  });

  it('should call onView when View button is clicked', async () => {
    const user = userEvent.setup();
    render(<JobCard job={mockJob} onEdit={mockOnEdit} onDelete={mockOnDelete} onView={mockOnView} />);

    await user.click(screen.getByText('View'));

    expect(mockOnView).toHaveBeenCalledWith('job-123');
  });

  it('should call onEdit when edit button is clicked', async () => {
    const user = userEvent.setup();
    render(<JobCard job={mockJob} onEdit={mockOnEdit} onDelete={mockOnDelete} onView={mockOnView} />);

    const editButtons = screen.getAllByRole('button');
    // Edit button is the second-to-last icon button
    await user.click(editButtons[editButtons.length - 2]);

    expect(mockOnEdit).toHaveBeenCalledWith(mockJob);
  });

  it('should call onDelete when delete button is clicked', async () => {
    const user = userEvent.setup();
    render(<JobCard job={mockJob} onEdit={mockOnEdit} onDelete={mockOnDelete} onView={mockOnView} />);

    const buttons = screen.getAllByRole('button');
    const deleteButton = buttons[buttons.length - 1]; // Last button is delete
    await user.click(deleteButton);

    expect(mockOnDelete).toHaveBeenCalledWith('job-123');
  });

  it('should not render location when not provided', () => {
    const jobWithoutLocation = { ...mockJob, location: undefined };
    render(<JobCard job={jobWithoutLocation} onEdit={mockOnEdit} onDelete={mockOnDelete} onView={mockOnView} />);

    expect(screen.queryByText('San Francisco')).not.toBeInTheDocument();
  });

  it('should not render remote status chip when not provided', () => {
    const jobWithoutRemote = { ...mockJob, remoteStatus: undefined };
    render(<JobCard job={jobWithoutRemote} onEdit={mockOnEdit} onDelete={mockOnDelete} onView={mockOnView} />);

    expect(screen.queryByText('REMOTE')).not.toBeInTheDocument();
  });
});
