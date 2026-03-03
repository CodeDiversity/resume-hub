import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import BuildResumeWorkflow from '../BuildResumeWorkflow';

vi.mock('../../../../../services/workHistory', () => ({
  getWorkHistoryList: vi.fn().mockResolvedValue([]),
}));

vi.mock('../../../../jobs/jobsApi', () => ({
  useGetJobsQuery: vi.fn(() => ({ data: [], isLoading: false })),
}));

vi.mock('../../../../bullets/bulletsApi', () => ({
  useGetBulletsQuery: vi.fn(() => ({ data: [], isLoading: false })),
}));

vi.mock('../../../../resumes/resumesApi', () => ({
  useCreateResumeMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
  useUpdateResumeMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
}));

vi.mock('../../WorkHistorySelector', () => ({
  default: () => <div>WorkHistorySelectorMock</div>,
}));

vi.mock('../../BulletSelector', () => ({
  default: () => <div>BulletSelectorMock</div>,
}));

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('BuildResumeWorkflow', () => {
  it('renders canonical stage labels and starts on Select Content', () => {
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    expect(screen.getByRole('heading', { name: 'Select Content' })).toBeInTheDocument();
    expect(screen.getByText('Organize Sections')).toBeInTheDocument();
    expect(screen.getByText('Review & Export')).toBeInTheDocument();
  });

  it('gates jump navigation to completed stages and supports linear next/back', async () => {
    const user = userEvent.setup();
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    expect(screen.getByRole('button', { name: /Step 3 Review & Export Upcoming/i })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: /Step 3 Review & Export Upcoming/i }));
    expect(screen.getByRole('heading', { name: 'Select Content' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('heading', { name: 'Organize Sections' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Step 1 Select Content Completed/i }));
    expect(screen.getByRole('heading', { name: 'Select Content' })).toBeInTheDocument();
  });
});
