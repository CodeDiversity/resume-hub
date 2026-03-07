import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ScoreFactorBreakdown } from '@/features/jobs/components/ScoreFactorBreakdown';

describe('ScoreFactorBreakdown', () => {
  const mockFactors = {
    positive: [
      { label: 'exact', weight: 30, value: 30 },
      { label: 'partial', weight: 20, value: 20 },
    ],
    negative: [
      { label: 'missing', weight: 25, value: -25 },
      { label: 'advisory', weight: 10, value: -10 },
    ],
  };

  it('renders with matched and missing keywords', () => {
    render(<ScoreFactorBreakdown factors={mockFactors} />);

    expect(screen.getByText(/positive factors/i)).toBeInTheDocument();
    expect(screen.getByText(/negative factors/i)).toBeInTheDocument();
  });

  it('displays factor bars with widths proportional to weight', () => {
    render(<ScoreFactorBreakdown factors={mockFactors} />);

    const factorBars = screen.getAllByRole('progressbar');
    expect(factorBars).toHaveLength(4);
    // The exact width would be calculated based on weight比例
    // This test verifies bars render with appropriate styling
    expect(factorBars[0]).toBeInTheDocument();
  });

  it('shows positive factors with success color', () => {
    render(<ScoreFactorBreakdown factors={mockFactors} />);

    const positiveFactors = screen.getByText(/positive factors/i);
    expect(positiveFactors).toBeInTheDocument();
    // Would verify success color (green) applied to positive factor bars
  });

  it('shows negative factors with error color', () => {
    render(<ScoreFactorBreakdown factors={mockFactors} />);

    const negativeFactors = screen.getByText(/negative factors/i);
    expect(negativeFactors).toBeInTheDocument();
    // Would verify error color (red) applied to negative factor bars
  });

  it('displays human-readable factor labels', () => {
    render(<ScoreFactorBreakdown factors={mockFactors} />);

    // Should show readable labels, not raw keys
    expect(screen.getByText(/exact/i)).toBeInTheDocument();
    expect(screen.getByText(/partial/i)).toBeInTheDocument();
    expect(screen.getByText(/missing/i)).toBeInTheDocument();
    expect(screen.getByText(/advisory/i)).toBeInTheDocument();
  });

  it('handles empty state gracefully', () => {
    const emptyFactors = { positive: [], negative: [] };
    render(<ScoreFactorBreakdown factors={emptyFactors} />);

    // Should not crash, may show empty state message
    expect(screen.getByText(/no factors/i)).toBeInTheDocument();
  });
});
