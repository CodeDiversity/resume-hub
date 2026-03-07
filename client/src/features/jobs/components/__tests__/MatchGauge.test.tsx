import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MatchGauge } from '@/features/jobs/components/MatchGauge';

describe('MatchGauge', () => {
  it('renders with score 85 displays "85% - Great Match"', () => {
    render(<MatchGauge score={85} />);
    expect(screen.getByText('85% - Great Match')).toBeInTheDocument();
  });

  it('renders with score 100 displays "100% - Great Match"', () => {
    render(<MatchGauge score={100} />);
    expect(screen.getByText('100% - Great Match')).toBeInTheDocument();
  });

  it('renders with score 75 displays "75% - Good Match"', () => {
    render(<MatchGauge score={75} />);
    expect(screen.getByText('75% - Good Match')).toBeInTheDocument();
  });

  it('renders with score 60 displays "60% - Good Match"', () => {
    render(<MatchGauge score={60} />);
    expect(screen.getByText('60% - Good Match')).toBeInTheDocument();
  });

  it('renders with score 50 displays "50% - Fair Match"', () => {
    render(<MatchGauge score={50} />);
    expect(screen.getByText('50% - Fair Match')).toBeInTheDocument();
  });

  it('renders with score 40 displays "40% - Fair Match"', () => {
    render(<MatchGauge score={40} />);
    expect(screen.getByText('40% - Fair Match')).toBeInTheDocument();
  });

  it('renders with score 0 displays "0% - Needs Work"', () => {
    render(<MatchGauge score={0} />);
    expect(screen.getByText('0% - Needs Work')).toBeInTheDocument();
  });

  it('renders with score 35 displays "35% - Needs Work"', () => {
    render(<MatchGauge score={35} />);
    expect(screen.getByText('35% - Needs Work')).toBeInTheDocument();
  });
});
