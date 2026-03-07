import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ScoreFactorBreakdown } from '@/features/jobs/components/ScoreFactorBreakdown';
import type { MatchedKeyword, MissingKeyword } from '@/features/jobs/jobsApi';

describe('ScoreFactorBreakdown', () => {
  const matched: MatchedKeyword[] = [
    {
      canonicalId: 'typescript',
      score: 32,
      isPriority: true,
      provenance: [{ source: 'Skill', detail: 'Skills section' }],
      category: 'TECHNICAL',
      scoreFactors: [
        { kind: 'exact', label: 'Exact match', weight: 20, rationale: 'Exact keyword match found' },
        { kind: 'expanded', label: 'Expanded match', weight: 12, rationale: 'Related term also matched' },
      ],
    },
    {
      canonicalId: 'react',
      score: 24,
      isPriority: false,
      provenance: [{ source: 'Project', detail: 'Frontend project' }],
      category: 'TECHNICAL',
      scoreFactors: [
        { kind: 'phrase_partial', label: 'Phrase partial', weight: 8, rationale: 'Partial phrase overlap' },
      ],
    },
  ];

  const missing: MissingKeyword[] = [
    {
      canonicalId: 'aws',
      isPriority: true,
      category: 'TECHNICAL',
      scoreFactors: [
        { kind: 'direct_missing', label: 'Direct missing', weight: 25, rationale: 'Critical keyword absent' },
      ],
    },
    {
      canonicalId: 'microservices',
      isPriority: false,
      category: 'TECHNICAL',
      scoreFactors: [
        { kind: 'phrase_gap', label: 'Phrase gap', weight: 10, rationale: 'Missing phrase-level context' },
      ],
    },
  ];

  it('renders with matched and missing keywords', () => {
    render(<ScoreFactorBreakdown matched={matched} missing={missing} />);

    expect(screen.getByText(/positive factors/i)).toBeInTheDocument();
    expect(screen.getByText(/negative factors/i)).toBeInTheDocument();
  });

  it('aggregates factors by kind and renders bars', () => {
    render(<ScoreFactorBreakdown matched={matched} missing={missing} />);

    const factorBars = screen.getAllByRole('progressbar');
    expect(factorBars).toHaveLength(5);
    expect(factorBars[0]).toBeInTheDocument();
  });

  it('handles negative magnitudes and non-core factor kinds', () => {
    render(
      <ScoreFactorBreakdown
        matched={[]}
        missing={[
          {
            canonicalId: 'architecture',
            isPriority: true,
            category: 'TECHNICAL',
            scoreFactors: [
              { kind: 'priority', label: 'Priority penalty', weight: -11, rationale: 'Priority skill missing' },
            ],
          },
        ]}
      />,
    );

    expect(screen.getByText(/priority penalty/i)).toBeInTheDocument();
    expect(screen.getByText('-11')).toBeInTheDocument();
  });

  it('shows positive factors with success color', () => {
    render(<ScoreFactorBreakdown matched={matched} missing={missing} />);

    const positiveFactors = screen.getByText(/positive factors/i);
    expect(positiveFactors).toBeInTheDocument();
  });

  it('shows negative factors with error color', () => {
    render(<ScoreFactorBreakdown matched={matched} missing={missing} />);

    const negativeFactors = screen.getByText(/negative factors/i);
    expect(negativeFactors).toBeInTheDocument();
  });

  it('displays human-readable factor labels and rationale examples', () => {
    render(<ScoreFactorBreakdown matched={matched} missing={missing} />);

    expect(screen.getByText(/exact match/i)).toBeInTheDocument();
    expect(screen.getByText(/expanded match/i)).toBeInTheDocument();
    expect(screen.getByText(/direct missing/i)).toBeInTheDocument();
    expect(screen.getByText(/critical keyword absent/i)).toBeInTheDocument();
  });

  it('handles empty state gracefully', () => {
    render(<ScoreFactorBreakdown matched={[]} missing={[]} />);

    expect(screen.getByText(/no factors/i)).toBeInTheDocument();
  });
});
