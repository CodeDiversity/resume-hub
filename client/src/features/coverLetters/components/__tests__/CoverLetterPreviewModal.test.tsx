import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CoverLetterPreviewModal } from '../CoverLetterPreviewModal';
import type { Application } from '@/services/applications';
import type { CoverLetterTemplate } from '@/features/coverLetters/types/coverLetter';

const createMockApplication = (overrides: Partial<Application> = {}): Application => ({
  id: 'app-1',
  jobId: 'job-1',
  job: { id: 'job-1', company: 'Acme Corp', title: 'Software Engineer' },
  stage: 'APPLIED',
  appliedDate: '2024-01-15',
  userId: 'user-1',
  createdAt: '2024-01-15',
  updatedAt: '2024-01-15',
  ...overrides,
});

const createMockTemplate = (overrides: Partial<CoverLetterTemplate> = {}): CoverLetterTemplate => ({
  id: 'tmpl-1',
  name: 'Technical Cover Letter',
  userId: 'user-1',
  category: 'Technical',
  content: {
    salutation: 'Dear Hiring Manager,',
    opening: 'I am excited to apply for the {{jobTitle}} position at {{company}}.',
    body: ['I have extensive experience in software development.'],
    closing: 'Thank you for your consideration.',
    signature: 'Best regards',
  },
  createdAt: '2024-01-01',
  updatedAt: '2024-01-01',
  ...overrides,
});

describe('CoverLetterPreviewModal', () => {
  const defaultProps = {
    open: true,
    onClose: vi.fn(),
    application: createMockApplication(),
    coverLetterTemplate: createMockTemplate(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders dialog with template name in title', () => {
    render(<CoverLetterPreviewModal {...defaultProps} />);
    expect(screen.getByText('Preview: Technical Cover Letter')).toBeInTheDocument();
  });

  it('renders all cover letter content blocks', () => {
    render(<CoverLetterPreviewModal {...defaultProps} />);

    expect(screen.getByText(/Dear Hiring Manager,/)).toBeInTheDocument();
    expect(screen.getByText(/I am excited to apply/)).toBeInTheDocument();
    expect(screen.getByText(/extensive experience/)).toBeInTheDocument();
    expect(screen.getByText(/Thank you for your consideration/)).toBeInTheDocument();
    expect(screen.getByText(/Best regards/)).toBeInTheDocument();
  });

  it('calls onClose when Close button is clicked', async () => {
    const user = userEvent.setup();
    render(<CoverLetterPreviewModal {...defaultProps} />);

    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
  });

  it('renders with open=false and does not render content', () => {
    render(<CoverLetterPreviewModal {...defaultProps} open={false} />);
    expect(screen.queryByText('Preview: Technical Cover Letter')).not.toBeInTheDocument();
  });

  it('renders Download PDF button', () => {
    render(<CoverLetterPreviewModal {...defaultProps} />);
    expect(screen.getByRole('button', { name: 'Download PDF' })).toBeInTheDocument();
  });

  it('renders Close button', () => {
    render(<CoverLetterPreviewModal {...defaultProps} />);
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
  });

  it('does not show validation error when all placeholders are substituted', () => {
    render(<CoverLetterPreviewModal {...defaultProps} />);
    expect(screen.queryByText(/Missing personalization/)).not.toBeInTheDocument();
  });

  it('displays application company and job title in content', () => {
    render(<CoverLetterPreviewModal {...defaultProps} />);
    // The content should contain the substituted values from the application
    expect(screen.getByText(/Acme Corp/)).toBeInTheDocument();
    expect(screen.getByText(/Software Engineer/)).toBeInTheDocument();
  });
});
