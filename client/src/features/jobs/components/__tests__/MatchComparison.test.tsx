import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MatchComparison } from '@/features/jobs/components/MatchComparison';
import type { MatchedKeyword, MissingKeyword } from '@/features/jobs/jobsApi';

describe('MatchComparison', () => {
  const matchedKeywords: MatchedKeyword[] = [
    {
      canonicalId: 'react',
      isPriority: true,
      provenance: [
        { source: 'skills', detail: 'React' },
      ],
    },
    {
      canonicalId: 'typescript',
      isPriority: false,
      provenance: [
        { source: 'skills', detail: 'TypeScript' },
      ],
    },
  ];

  const missingKeywords: MissingKeyword[] = [
    {
      canonicalId: 'node',
      isPriority: true,
    },
    {
      canonicalId: 'python',
      isPriority: false,
    },
  ];

  it('renders matched keywords section', () => {
    render(<MatchComparison matched={matchedKeywords} missing={[]} />);

    expect(screen.getByText('Matched Skills')).toBeInTheDocument();
    expect(screen.getByText('react')).toBeInTheDocument();
    expect(screen.getByText('typescript')).toBeInTheDocument();
  });

  it('renders missing keywords section', () => {
    render(<MatchComparison matched={[]} missing={missingKeywords} />);

    expect(screen.getByText('Direct Missing Gaps')).toBeInTheDocument();
    expect(screen.getByText('node')).toBeInTheDocument();
    expect(screen.getByText('python')).toBeInTheDocument();
  });

  it('renders both matched and missing sections', () => {
    render(<MatchComparison matched={matchedKeywords} missing={missingKeywords} />);

    expect(screen.getByText('Matched Skills')).toBeInTheDocument();
    expect(screen.getByText('Direct Missing Gaps')).toBeInTheDocument();
  });

  it('shows count badges for matched and missing', () => {
    render(<MatchComparison matched={matchedKeywords} missing={missingKeywords} />);

    // Should show count badges (2 matched, 2 missing)
    const counts = screen.getAllByText('2');
    expect(counts).toHaveLength(2);
  });

  // Future: Test partial section for phrase_gap
  // Future: Test advisory section for implied_recommendation

  it('handles empty matched and missing arrays', () => {
    render(<MatchComparison matched={[]} missing={[]} />);

    expect(screen.getByText('No direct matches found.')).toBeInTheDocument();
    expect(screen.getByText('Excellent! No major gaps detected.')).toBeInTheDocument();
  });
});
