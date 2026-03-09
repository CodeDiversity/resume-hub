import { render, screen } from '@testing-library/react';
import { ApplicationStats } from '@/features/applications/components/ApplicationStats';
import type { Application } from '@/services/applications';

const mockApplications: Application[] = [
  {
    id: '1',
    jobId: 'job-1',
    job: { id: 'job-1', company: 'Company A', title: 'Frontend Developer' },
    stage: 'APPLIED',
    appliedDate: '2024-01-01',
    userId: 'user-1',
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  },
  {
    id: '2',
    jobId: 'job-2',
    job: { id: 'job-2', company: 'Company B', title: 'Backend Developer' },
    stage: 'INTERVIEW',
    respondedAt: '2024-01-02',
    appliedDate: '2024-01-02',
    userId: 'user-1',
    createdAt: '2024-01-02',
    updatedAt: '2024-01-02',
  },
  {
    id: '3',
    jobId: 'job-3',
    job: { id: 'job-3', company: 'Company C', title: 'Full Stack Developer' },
    stage: 'OFFER',
    respondedAt: '2024-01-03',
    appliedDate: '2024-01-03',
    userId: 'user-1',
    createdAt: '2024-01-03',
    updatedAt: '2024-01-03',
  },
  {
    id: '4',
    jobId: 'job-4',
    job: { id: 'job-4', company: 'Company D', title: 'React Developer' },
    stage: 'REJECTED',
    appliedDate: '2024-01-04',
    userId: 'user-1',
    createdAt: '2024-01-04',
    updatedAt: '2024-01-04',
  },
  {
    id: '5',
    jobId: 'job-5',
    job: { id: 'job-5', company: 'Company E', title: 'Vue Developer' },
    stage: 'GHOSTED',
    appliedDate: '2024-01-05',
    userId: 'user-1',
    createdAt: '2024-01-05',
    updatedAt: '2024-01-05',
  },
];

describe('ApplicationStats', () => {
  // Test 1: Given empty applications array, total count displays "0", response rate displays "0%"
  it('displays 0 for total count and 0% for response rate when applications array is empty', () => {
    render(<ApplicationStats applications={[]} />);

    // Check that Total Applications card shows 0
    expect(screen.getByText('Total Applications')).toBeInTheDocument();
    expect(screen.getAllByText('0')[0]).toBeInTheDocument();
    // Check that Response Rate card shows 0%
    expect(screen.getByText('Response Rate')).toBeInTheDocument();
    expect(screen.getByText('0%')).toBeInTheDocument();
  });

  // Test 2: Given applications with various stages, total count equals array length
  it('displays total count equal to array length', () => {
    render(<ApplicationStats applications={mockApplications} />);

    // Find the total count by looking at the card that has "Total Applications"
    const totalCard = screen.getByText('Total Applications').closest('.MuiCardContent-root');
    expect(totalCard).toHaveTextContent('5');
  });

  // Test 3: Given applications with mixed stages, response rate calculates (Applied + Interview + Offer) / Total * 100
  it('calculates response rate correctly', () => {
    render(<ApplicationStats applications={mockApplications} />);
    // 3 non-rejected/ghosted: Applied(1) + Interview(1) + Offer(1) = 3
    // Total: 5
    // Response rate: 3/5 * 100 = 60%
    const responseCard = screen.getByText('Response Rate').closest('.MuiCardContent-root');
    expect(responseCard).toHaveTextContent('60%');
  });

  // Test 4: Given applications in Interview stage, interview count equals number of those applications
  it('displays correct interview count', () => {
    render(<ApplicationStats applications={mockApplications} />);

    // Find the Interviews card
    const interviewCard = screen.getByText('Interviews').closest('.MuiCardContent-root');
    expect(interviewCard).toHaveTextContent('1');
  });

  // Test 5: Given applications in Offer stage, offer count equals number of those applications
  it('displays correct offer count', () => {
    render(<ApplicationStats applications={mockApplications} />);

    // Find the Offers card
    const offerCard = screen.getByText('Offers').closest('.MuiCardContent-root');
    expect(offerCard).toHaveTextContent('1');
  });

  // Test 6: Response rate should not decrease when application goes from INTERVIEW to GHOSTED
  // Once responded (respondedAt set), they count toward response rate forever
  it('maintains response rate when application is ghosted after interview', () => {
    // Application was interviewed (respondedAt set), now ghosted
    const ghostedAfterInterview: Application[] = [
      {
        id: '1',
        jobId: 'job-1',
        job: { id: 'job-1', company: 'Company A', title: 'Developer' },
        stage: 'GHOSTED',
        respondedAt: '2024-01-01', // Was interviewed before being ghosted
        appliedDate: '2024-01-01',
        userId: 'user-1',
        createdAt: '2024-01-01',
        updatedAt: '2024-01-02',
      },
      {
        id: '2',
        jobId: 'job-2',
        job: { id: 'job-2', company: 'Company B', title: 'Developer' },
        stage: 'REJECTED', // Never got a response
        appliedDate: '2024-01-02',
        userId: 'user-1',
        createdAt: '2024-01-02',
        updatedAt: '2024-01-02',
      },
    ];

    render(<ApplicationStats applications={ghostedAfterInterview} />);

    // Response rate should be 50% (1 responded / 2 total)
    // Even though app #1 is now GHOSTED, it still had a response (respondedAt is set)
    const responseCard = screen.getByText('Response Rate').closest('.MuiCardContent-root');
    expect(responseCard).toHaveTextContent('50%');
  });
});
