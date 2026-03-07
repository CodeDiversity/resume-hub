import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import JDParser from '@/components/parser/JDParser';
import type { KeywordAnalysis } from '@/services/parser';

const mockAnalysis: KeywordAnalysis = {
  keywords: ['react', 'typescript', 'node'],
  responsibilities: ['Managed a team of 5 developers', 'Built React application'],
  coverageScore: 60,
  matchedKeywords: ['react', 'typescript'],
  missingKeywords: ['node'],
  bulletSuggestions: ['Demonstrated experience with node'],
};

const compatAnalysis = {
  score: 82,
  summary: 'Strong match',
  matched: [{ canonicalId: 'React', score: 1, isPriority: false, category: 'TECHNICAL' }],
  missing: [{ canonicalId: 'GraphQL', isPriority: true, category: 'TECHNICAL' }],
  suggestions: [],
  breakdown: [],
  keywords: ['React', 'GraphQL'],
  responsibilities: [],
  coverageScore: 82,
  matchedKeywords: ['React'],
  missingKeywords: ['GraphQL'],
  bulletSuggestions: [],
} satisfies KeywordAnalysis;

describe('JDParser', () => {
  const mockOnAnalyze = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render analyze button', () => {
    render(
      <JDParser
        analysis={null}
        loading={false}
        error={null}
        onAnalyze={mockOnAnalyze}
        hasJobDescription={true}
      />,
    );

    expect(screen.getByText('Analyze Keywords')).toBeInTheDocument();
  });

  it('should call onAnalyze when button is clicked', async () => {
    const user = userEvent.setup();
    render(
      <JDParser
        analysis={null}
        loading={false}
        error={null}
        onAnalyze={mockOnAnalyze}
        hasJobDescription={true}
      />,
    );

    await user.click(screen.getByText('Analyze Keywords'));

    expect(mockOnAnalyze).toHaveBeenCalled();
  });

  it('should show loading state', () => {
    render(
      <JDParser
        analysis={null}
        loading={true}
        error={null}
        onAnalyze={mockOnAnalyze}
        hasJobDescription={true}
      />,
    );

    expect(screen.getByText('Analyzing...')).toBeInTheDocument();
  });

  it('should show error message', () => {
    render(
      <JDParser
        analysis={null}
        loading={false}
        error="Failed to analyze"
        onAnalyze={mockOnAnalyze}
        hasJobDescription={true}
      />,
    );

    expect(screen.getByText('Failed to analyze')).toBeInTheDocument();
  });

  it('should render analysis results', () => {
    render(
      <JDParser
        analysis={mockAnalysis}
        loading={false}
        error={null}
        onAnalyze={mockOnAnalyze}
        hasJobDescription={true}
      />,
    );

    expect(screen.getByText('JD Keyword Analysis')).toBeInTheDocument();
  });

  it('should render identified responsibilities', () => {
    render(
      <JDParser
        analysis={mockAnalysis}
        loading={false}
        error={null}
        onAnalyze={mockOnAnalyze}
        hasJobDescription={true}
      />,
    );

    expect(screen.getByText('Identified Responsibilities')).toBeInTheDocument();
  });

  it('should not crash when optional legacy arrays are empty on enriched analysis results', () => {
    render(
      <JDParser
        analysis={compatAnalysis}
        loading={false}
        error={null}
        onAnalyze={mockOnAnalyze}
        hasJobDescription={true}
      />,
    );

    expect(screen.getByText('JD Keyword Analysis')).toBeInTheDocument();
    expect(screen.queryByText('Identified Responsibilities')).not.toBeInTheDocument();
    expect(screen.queryByText('Suggested Bullets to Add')).not.toBeInTheDocument();
  });

  it('should render bullet suggestions', () => {
    render(
      <JDParser
        analysis={mockAnalysis}
        loading={false}
        error={null}
        onAnalyze={mockOnAnalyze}
        hasJobDescription={true}
      />,
    );

    expect(screen.getByText('Suggested Bullets to Add')).toBeInTheDocument();
  });

  it('should show info message when no job description', () => {
    render(
      <JDParser
        analysis={null}
        loading={false}
        error={null}
        onAnalyze={mockOnAnalyze}
        hasJobDescription={false}
      />,
    );

    expect(screen.getByText(/doesn't have a job description/)).toBeInTheDocument();
  });

  it('should disable button when loading', () => {
    render(
      <JDParser
        analysis={null}
        loading={true}
        error={null}
        onAnalyze={mockOnAnalyze}
        hasJobDescription={true}
      />,
    );

    const button = screen.getByRole('button', { name: /analyzing/i });
    expect(button).toBeDisabled();
  });
});
