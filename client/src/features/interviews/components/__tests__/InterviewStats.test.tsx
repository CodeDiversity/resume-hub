import { render, screen } from '@testing-library/react';
import { InterviewStats } from '@/features/interviews/components/InterviewStats';
import type { Interview, InterviewOutcome } from '@/features/interviews/types';

// Test INSTATS-01: total interviews count displayed
// Test INSTATS-02: conversion rate calculated correctly (passed/(passed+failed+withdrawn))
// Test INSTATS-03: outcome breakdown displayed (pending, passed, failed, withdrawn)

const createMockInterview = (overrides: Partial<Interview> = {}): Interview => ({
  id: '1',
  applicationId: 'app-1',
  roundNumber: 1,
  type: 'PHONE' as const,
  interviewer: 'John Doe',
  scheduledDate: '2024-01-01',
  outcome: 'PENDING' as InterviewOutcome,
  createdAt: '2024-01-01',
  updatedAt: '2024-01-01',
  ...overrides,
});

describe('InterviewStats', () => {
  // Test INSTATS-01: Given empty interviews array, total count displays "0"
  it('displays 0 for total interviews when array is empty', () => {
    render(<InterviewStats interviews={[]} />);

    expect(screen.getByText('Total Interviews')).toBeInTheDocument();
    const totalCard = screen.getByText('Total Interviews').closest('.MuiCardContent-root');
    expect(totalCard).toHaveTextContent('0');
  });

  // Test INSTATS-01: Given interviews array, total count equals array length
  it('displays total count equal to array length', () => {
    const mockInterviews = [
      createMockInterview({ id: '1' }),
      createMockInterview({ id: '2' }),
      createMockInterview({ id: '3' }),
    ];

    render(<InterviewStats interviews={mockInterviews} />);

    const totalCard = screen.getByText('Total Interviews').closest('.MuiCardContent-root');
    expect(totalCard).toHaveTextContent('3');
  });

  // Test INSTATS-02: Conversion rate calculates correctly when there are completed interviews
  it('calculates conversion rate correctly', () => {
    const mockInterviews = [
      createMockInterview({ id: '1', outcome: 'PASSED' }),
      createMockInterview({ id: '2', outcome: 'FAILED' }),
      createMockInterview({ id: '3', outcome: 'PASSED' }),
      createMockInterview({ id: '4', outcome: 'FAILED' }),
    ];

    render(<InterviewStats interviews={mockInterviews} />);

    // 2 passed / 4 total completed = 50%
    const conversionCard = screen.getByText('Conversion Rate').closest('.MuiCardContent-root');
    expect(conversionCard).toHaveTextContent('50%');
  });

  // Test INSTATS-02: Shows "N/A" when no completed interviews
  it('shows N/A when no completed interviews', () => {
    const mockInterviews = [
      createMockInterview({ id: '1', outcome: 'PENDING' }),
      createMockInterview({ id: '2', outcome: 'PENDING' }),
    ];

    render(<InterviewStats interviews={mockInterviews} />);

    const conversionCard = screen.getByText('Conversion Rate').closest('.MuiCardContent-root');
    expect(conversionCard).toHaveTextContent('N/A');
  });

  // Test INSTATS-03: Outcome breakdown displays correctly - Pending
  it('displays correct pending count', () => {
    const mockInterviews = [
      createMockInterview({ id: '1', outcome: 'PENDING' }),
      createMockInterview({ id: '2', outcome: 'PENDING' }),
      createMockInterview({ id: '3', outcome: 'PASSED' }),
    ];

    render(<InterviewStats interviews={mockInterviews} />);

    const pendingCard = screen.getByText('Pending').closest('.MuiCardContent-root');
    expect(pendingCard).toHaveTextContent('2');
  });

  // Test INSTATS-03: Outcome breakdown displays correctly - Passed
  it('displays correct passed count', () => {
    const mockInterviews = [
      createMockInterview({ id: '1', outcome: 'PASSED' }),
      createMockInterview({ id: '2', outcome: 'FAILED' }),
      createMockInterview({ id: '3', outcome: 'PASSED' }),
    ];

    render(<InterviewStats interviews={mockInterviews} />);

    const passedCard = screen.getByText('Passed').closest('.MuiCardContent-root');
    expect(passedCard).toHaveTextContent('2');
  });

  // Test INSTATS-03: Outcome breakdown displays correctly - Failed
  it('displays correct failed count', () => {
    const mockInterviews = [
      createMockInterview({ id: '1', outcome: 'FAILED' }),
      createMockInterview({ id: '2', outcome: 'FAILED' }),
      createMockInterview({ id: '3', outcome: 'PASSED' }),
    ];

    render(<InterviewStats interviews={mockInterviews} />);

    const failedCard = screen.getByText('Failed').closest('.MuiCardContent-root');
    expect(failedCard).toHaveTextContent('2');
  });

  // Test INSTATS-03: Outcome breakdown displays correctly - Withdrawn
  it('displays correct withdrawn count', () => {
    const mockInterviews = [
      createMockInterview({ id: '1', outcome: 'WITHDRAWN' }),
      createMockInterview({ id: '2', outcome: 'PASSED' }),
      createMockInterview({ id: '3', outcome: 'WITHDRAWN' }),
    ];

    render(<InterviewStats interviews={mockInterviews} />);

    const withdrawnCard = screen.getByText('Withdrawn').closest('.MuiCardContent-root');
    expect(withdrawnCard).toHaveTextContent('2');
  });

  // Test INSTATS-02: Conversion rate excludes PENDING from denominator
  it('excludes pending from conversion rate calculation', () => {
    const mockInterviews = [
      createMockInterview({ id: '1', outcome: 'PASSED' }),
      createMockInterview({ id: '2', outcome: 'FAILED' }),
      createMockInterview({ id: '3', outcome: 'PENDING' }),
      createMockInterview({ id: '4', outcome: 'PENDING' }),
    ];

    render(<InterviewStats interviews={mockInterviews} />);

    // Only 2 completed (passed + failed), 1 passed
    // Conversion: 1/2 = 50%
    const conversionCard = screen.getByText('Conversion Rate').closest('.MuiCardContent-root');
    expect(conversionCard).toHaveTextContent('50%');
  });

  // Test: All outcomes with mixed data
  it('displays all stats correctly with mixed data', () => {
    const mockInterviews = [
      createMockInterview({ id: '1', outcome: 'PENDING' }),
      createMockInterview({ id: '2', outcome: 'PASSED' }),
      createMockInterview({ id: '3', outcome: 'FAILED' }),
      createMockInterview({ id: '4', outcome: 'WITHDRAWN' }),
      createMockInterview({ id: '5', outcome: 'PASSED' }),
    ];

    render(<InterviewStats interviews={mockInterviews} />);

    // Total: 5
    const totalCard = screen.getByText('Total Interviews').closest('.MuiCardContent-root');
    expect(totalCard).toHaveTextContent('5');

    // Pending: 1
    const pendingCard = screen.getByText('Pending').closest('.MuiCardContent-root');
    expect(pendingCard).toHaveTextContent('1');

    // Passed: 2
    const passedCard = screen.getByText('Passed').closest('.MuiCardContent-root');
    expect(passedCard).toHaveTextContent('2');

    // Failed: 1
    const failedCard = screen.getByText('Failed').closest('.MuiCardContent-root');
    expect(failedCard).toHaveTextContent('1');

    // Withdrawn: 1
    const withdrawnCard = screen.getByText('Withdrawn').closest('.MuiCardContent-root');
    expect(withdrawnCard).toHaveTextContent('1');

    // Conversion: 2 passed / 4 completed = 50%
    const conversionCard = screen.getByText('Conversion Rate').closest('.MuiCardContent-root');
    expect(conversionCard).toHaveTextContent('50%');
  });
});
