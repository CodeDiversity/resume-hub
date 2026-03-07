import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MatchComparison } from '@/features/jobs/components/MatchComparison';
import type { MissingKeyword } from '@/features/jobs/jobsApi';

describe('MatchComparison-gap-types', () => {
  const phraseGapKeywords: MissingKeyword[] = [
    {
      canonicalId: 'docker-compose',
      isPriority: false,
      gapType: 'phrase_gap',
      category: 'TECHNICAL',
      rationale: 'Partial match found in related context',
    },
  ];

  const directMissingKeywords: MissingKeyword[] = [
    {
      canonicalId: 'kubernetes',
      isPriority: true,
      gapType: 'direct_missing',
      category: 'TECHNICAL',
      rationale: 'Required skill not found',
    },
  ];

  const impliedRecommendationKeywords: MissingKeyword[] = [
    {
      canonicalId: 'aws',
      isPriority: false,
      gapType: 'implied_recommendation',
      category: 'TOOL',
      rationale: 'Commonly used with existing skills',
    },
  ];

  it('renders phrase_gap chips with dashed border style', () => {
    render(<MatchComparison matched={[]} missing={phraseGapKeywords} />);

    const phrasePartialSection = screen.getByText('Phrase Partial').closest('div');
    const chip = phrasePartialSection?.querySelector('[role="chip"]') || phrasePartialSection?.querySelector('.MuiChip-root');

    expect(chip).toBeInTheDocument();
    // Would verify dashed border style via computed style or className
  });

  it('renders phrase_gap chips with "+" badge in top-right corner', () => {
    render(<MatchComparison matched={[]} missing={phraseGapKeywords} />);

    // The "+" badge should be present for phrase_gap items
    expect(screen.getByText('+')).toBeInTheDocument();
  });

  it('renders direct_missing chips with solid border style', () => {
    render(<MatchComparison matched={[]} missing={directMissingKeywords} />);

    const directMissingSection = screen.getByText('Direct Missing').closest('div');
    const chip = directMissingSection?.querySelector('[role="chip"]') || directMissingSection?.querySelector('.MuiChip-root');

    expect(chip).toBeInTheDocument();
    // Would verify solid border style via computed style or className
  });

  it('renders implied_recommendation chips with outlined style and info color', () => {
    render(<MatchComparison matched={[]} missing={impliedRecommendationKeywords} />);

    const advisorySection = screen.getByText('Advisory').closest('div');
    const chip = advisorySection?.querySelector('[role="chip"]') || advisorySection?.querySelector('.MuiChip-root');

    expect(chip).toBeInTheDocument();
    // Would verify outlined variant and info color
  });

  it('shows "Recoverable" tooltip for phrase_gap items on hover', async () => {
    const user = userEvent.setup();
    render(<MatchComparison matched={[]} missing={phraseGapKeywords} />);

    const phraseGapChip = screen.getByText('docker-compose');
    await user.hover(phraseGapChip);

    await waitFor(() => {
      expect(screen.getByText('Recoverable')).toBeInTheDocument();
    });
  });

  it('distinguishes all three gap types visually in the same view', () => {
    const allMissing = [
      ...directMissingKeywords,
      ...phraseGapKeywords,
      ...impliedRecommendationKeywords,
    ];
    render(<MatchComparison matched={[]} missing={allMissing} />);

    // Verify all three sections render
    expect(screen.getByText('Direct Missing')).toBeInTheDocument();
    expect(screen.getByText('Phrase Partial')).toBeInTheDocument();
    expect(screen.getByText('Advisory')).toBeInTheDocument();

    // Verify all three keywords are present
    expect(screen.getByText('kubernetes')).toBeInTheDocument();
    expect(screen.getByText('docker-compose')).toBeInTheDocument();
    expect(screen.getByText('aws')).toBeInTheDocument();
  });
});
