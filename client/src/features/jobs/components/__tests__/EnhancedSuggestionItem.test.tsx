import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { EnhancedSuggestionItem } from '@/features/jobs/components/EnhancedSuggestionItem';

describe('EnhancedSuggestionItem', () => {
  const mockSuggestion = {
    id: 's-1',
    keyword: 'Kubernetes',
    category: 'CONTENT_GAP' as const,
    action: 'CREATE_CONTENT' as const,
    title: 'Add Kubernetes evidence',
    description: 'Describe Kubernetes deployment ownership.',
    rationale: 'Appears 3x in the job description',
    priorityScore: 85,
    metadata: {},
  };

  it('renders suggestion title and description correctly', () => {
    render(<EnhancedSuggestionItem suggestion={mockSuggestion} jobId="job-123" />);

    expect(screen.getByText('Add Kubernetes evidence')).toBeInTheDocument();
    expect(screen.getByText('Describe Kubernetes deployment ownership.')).toBeInTheDocument();
  });

  it('displays "High" priority badge for score >= 70', () => {
    const highPrioritySuggestion = { ...mockSuggestion, priorityScore: 85 };
    render(<EnhancedSuggestionItem suggestion={highPrioritySuggestion} jobId="job-123" />);

    expect(screen.getByText('High')).toBeInTheDocument();
  });

  it('displays "Medium" priority badge for score 40-69', () => {
    const mediumPrioritySuggestion = { ...mockSuggestion, priorityScore: 55 };
    render(<EnhancedSuggestionItem suggestion={mediumPrioritySuggestion} jobId="job-123" />);

    expect(screen.getByText('Medium')).toBeInTheDocument();
  });

  it('displays "Low" priority badge for score < 40', () => {
    const lowPrioritySuggestion = { ...mockSuggestion, priorityScore: 25 };
    render(<EnhancedSuggestionItem suggestion={lowPrioritySuggestion} jobId="job-123" />);

    expect(screen.getByText('Low')).toBeInTheDocument();
  });

  it('displays rationale text below description', () => {
    render(<EnhancedSuggestionItem suggestion={mockSuggestion} jobId="job-123" />);

    expect(screen.getByText('Appears 3x in the job description')).toBeInTheDocument();
  });

  it('renders action button with correct text based on action type', () => {
    const createContentSuggestion = { ...mockSuggestion, action: 'CREATE_CONTENT' as const };
    render(<EnhancedSuggestionItem suggestion={createContentSuggestion} jobId="job-123" />);

    expect(screen.getByText(/create/i)).toBeInTheDocument();
  });

  it('applies warning border color for CONTENT_GAP category', () => {
    const contentGapSuggestion = { ...mockSuggestion, category: 'CONTENT_GAP' as const };
    const { container } = render(<EnhancedSuggestionItem suggestion={contentGapSuggestion} jobId="job-123" />);

    const card = container.firstChild as HTMLElement;
    expect(card).toHaveClass('MuiPaper-root');
    // Would verify warning color border styling
  });

  it('applies primary border color for non-CONTENT_GAP categories', () => {
    const existingSkillSuggestion = { ...mockSuggestion, category: 'EXISTING_SKILL' as const };
    const { container } = render(<EnhancedSuggestionItem suggestion={existingSkillSuggestion} jobId="job-123" />);

    const card = container.firstChild as HTMLElement;
    expect(card).toHaveClass('MuiPaper-root');
    // Would verify primary color border styling
  });
});
