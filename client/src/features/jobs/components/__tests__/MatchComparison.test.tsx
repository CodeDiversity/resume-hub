import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MatchComparison } from '@/features/jobs/components/MatchComparison';
import type { MatchedKeyword, MissingKeyword } from '@/features/jobs/jobsApi';

describe('MatchComparison', () => {
  const matchedKeywords: MatchedKeyword[] = [
    {
      canonicalId: 'react',
      score: 0.9,
      isPriority: true,
      provenance: [
        { source: 'Skill' as const, detail: 'React' },
      ],
      category: 'skills',
    },
    {
      canonicalId: 'typescript',
      score: 0.8,
      isPriority: false,
      provenance: [
        { source: 'Skill' as const, detail: 'TypeScript' },
      ],
      category: 'skills',
    },
  ];

  const directMissingKeywords: MissingKeyword[] = [
    {
      canonicalId: 'node',
      isPriority: true,
      category: 'skills',
      gapType: 'direct_missing',
    },
    {
      canonicalId: 'python',
      isPriority: false,
      category: 'skills',
      gapType: 'direct_missing',
    },
  ];

  const phrasePartialKeywords: MissingKeyword[] = [
    {
      canonicalId: 'docker',
      isPriority: false,
      category: 'skills',
      gapType: 'phrase_gap',
    },
  ];

  const advisoryKeywords: MissingKeyword[] = [
    {
      canonicalId: 'aws',
      isPriority: false,
      category: 'skills',
      gapType: 'implied_recommendation',
    },
  ];

  it('renders matched keywords section', () => {
    render(<MatchComparison matched={matchedKeywords} missing={[]} />);

    expect(screen.getByText('Matched Skills')).toBeInTheDocument();
    expect(screen.getByText('react')).toBeInTheDocument();
    expect(screen.getByText('typescript')).toBeInTheDocument();
  });

  it('renders direct missing section', () => {
    render(<MatchComparison matched={[]} missing={directMissingKeywords} />);

    expect(screen.getByText('Direct Missing')).toBeInTheDocument();
    expect(screen.getByText('node')).toBeInTheDocument();
    expect(screen.getByText('python')).toBeInTheDocument();
  });

  it('renders phrase partial section', () => {
    render(<MatchComparison matched={[]} missing={phrasePartialKeywords} />);

    expect(screen.getByText('Phrase Partial')).toBeInTheDocument();
    expect(screen.getByText('docker')).toBeInTheDocument();
  });

  it('renders advisory section', () => {
    render(<MatchComparison matched={[]} missing={advisoryKeywords} />);

    expect(screen.getByText('Advisory')).toBeInTheDocument();
    expect(screen.getByText('aws')).toBeInTheDocument();
  });

  it('renders all four sections with mixed data', () => {
    const allMissing = [
      ...directMissingKeywords,
      ...phrasePartialKeywords,
      ...advisoryKeywords,
    ];
    render(<MatchComparison matched={matchedKeywords} missing={allMissing} />);

    expect(screen.getByText('Matched Skills')).toBeInTheDocument();
    expect(screen.getByText('Direct Missing')).toBeInTheDocument();
    expect(screen.getByText('Phrase Partial')).toBeInTheDocument();
    expect(screen.getByText('Advisory')).toBeInTheDocument();
  });

  it('shows correct count badges for each section', () => {
    const allMissing = [
      ...directMissingKeywords,
      ...phrasePartialKeywords,
      ...advisoryKeywords,
    ];
    render(<MatchComparison matched={matchedKeywords} missing={allMissing} />);

    // Should show count badges (2 matched, 2 direct missing, 1 phrase partial, 1 advisory)
    const counts = screen.getAllByText(/\d+/);
    expect(counts).toHaveLength(4); // 4 sections total
    // Verify counts by checking which sections have which counts
    expect(screen.getAllByText('2')).toHaveLength(2); // matched and direct missing
    expect(screen.getAllByText('1')).toHaveLength(2); // phrase partial and advisory
  });

  it('handles empty arrays with empty messages', () => {
    render(<MatchComparison matched={[]} missing={[]} />);

    expect(screen.getByText('No direct matches found.')).toBeInTheDocument();
    expect(screen.getByText('Excellent! No major gaps detected.')).toBeInTheDocument();
    expect(screen.getByText('No phrase-level gaps detected.')).toBeInTheDocument();
    expect(screen.getByText('No advisory recommendations.')).toBeInTheDocument();
  });
});
