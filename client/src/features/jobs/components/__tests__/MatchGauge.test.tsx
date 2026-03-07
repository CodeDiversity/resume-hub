import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MatchGauge } from '@/features/jobs/components/MatchGauge';

describe('MatchGauge', () => {
  it('renders with score 85 displays "85%"', () => {
    render(<MatchGauge score={85} />);
    expect(screen.getByText('85%')).toBeInTheDocument();
  });

  // Future: Test for label "Great Match" for score >= 80
  // Future: Test for label "Good Match" for score 60-79
  // Future: Test for label "Needs Work" for score < 40

  it('renders with score 0 displays "0%"', () => {
    render(<MatchGauge score={0} />);
    expect(screen.getByText('0%')).toBeInTheDocument();
  });

  it('renders with score 100 displays "100%"', () => {
    render(<MatchGauge score={100} />);
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  it('renders "Match Score" label below gauge', () => {
    render(<MatchGauge score={75} />);
    expect(screen.getByText('Match Score')).toBeInTheDocument();
  });
});
