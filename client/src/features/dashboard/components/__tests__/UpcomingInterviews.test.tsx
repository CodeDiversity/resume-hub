import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { UpcomingInterviews } from '@/features/dashboard/components/UpcomingInterviews';
import type { UpcomingInterview } from '@/features/dashboard/types';

const mockInterviews: UpcomingInterview[] = [
  {
    id: 'int-1',
    applicationId: 'app-1',
    company: 'Google',
    role: 'Software Engineer',
    interviewType: 'PHONE',
    scheduledDate: '2024-01-25T10:00:00Z',
    formattedDate: 'Jan 25, 2024',
    formattedTime: '10:00 AM',
  },
  {
    id: 'int-2',
    applicationId: 'app-2',
    company: 'Meta',
    role: 'Frontend Developer',
    interviewType: 'VIDEO',
    scheduledDate: '2024-01-28T14:00:00Z',
    formattedDate: 'Jan 28, 2024',
    formattedTime: '2:00 PM',
  },
];

const renderWithProvider = (component: React.ReactElement) => {
  const store = configureStore({
    reducer: {
      auth: (state = { user: null }) => state,
      ui: (state = { snackbar: null }) => state,
    },
  });
  return render(<Provider store={store}>{component}</Provider>);
};

describe('UpcomingInterviews', () => {
  it('renders loading state when isLoading is true', () => {
    renderWithProvider(<UpcomingInterviews upcomingInterviews={[]} isLoading />);
    expect(screen.getByText('Loading...')).toBeDefined();
  });

  it('renders empty state when no upcoming interviews', () => {
    renderWithProvider(<UpcomingInterviews upcomingInterviews={[]} />);
    expect(screen.getByText(/No upcoming interviews scheduled/i)).toBeDefined();
  });

  it('renders interview items when data exists', () => {
    renderWithProvider(<UpcomingInterviews upcomingInterviews={mockInterviews} />);
    expect(screen.getByText('Google')).toBeDefined();
    expect(screen.getByText('Meta')).toBeDefined();
    expect(screen.getByText('PHONE')).toBeDefined();
    expect(screen.getByText('VIDEO')).toBeDefined();
  });

  it('calls onItemClick with applicationId when item is clicked', () => {
    const handleClick = vi.fn();
    renderWithProvider(
      <UpcomingInterviews upcomingInterviews={mockInterviews} onItemClick={handleClick} />
    );

    // Find the first list item button and click it
    const listItems = screen.getAllByRole('button');
    fireEvent.click(listItems[0]);

    expect(handleClick).toHaveBeenCalledWith('app-1');
  });
});
