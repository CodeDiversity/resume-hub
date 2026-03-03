import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import BuildResumeWorkflow from '../BuildResumeWorkflow';

vi.mock('../../../../../services/workHistory', () => ({
  getWorkHistoryList: vi.fn().mockResolvedValue([
    {
      id: 'job-1',
      company: 'A',
      title: 'Engineer',
      startDate: '2022-01-01',
      endDate: null,
      userId: 'u1',
      createdAt: '2022-01-01',
      updatedAt: '2022-01-01',
      bullets: [
        { id: 'wh-bullet-1', text: 'Led migration', strength: 5 },
        { id: 'wh-bullet-2', text: 'Improved latency', strength: 4 },
      ],
    },
  ]),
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
  default: ({
    selectedBulletIds,
    onSelectionChange,
  }: {
    selectedBulletIds: string[];
    onSelectionChange: (ids: string[]) => void;
  }) => (
    <div>
      <div>WorkHistorySelectorCount:{selectedBulletIds.length}</div>
      <button type="button" onClick={() => onSelectionChange(['wh-bullet-1'])}>
        Set Work History Bullets
      </button>
    </div>
  ),
}));

vi.mock('../../BulletSelector', () => ({
  default: ({
    selectedIds,
    onSelectionChange,
  }: {
    selectedIds: string[];
    onSelectionChange: (ids: string[]) => void;
  }) => (
    <div>
      <div>BulletSelectorCount:{selectedIds.length}</div>
      <button type="button" onClick={() => onSelectionChange(['global-bullet-1'])}>
        Set Global Bullets
      </button>
    </div>
  ),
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
  it('renders canonical stage labels and starts on Select Content', async () => {
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    expect(screen.getByRole('heading', { name: 'Select Content' })).toBeInTheDocument();
    expect(screen.getByText('Organize Sections')).toBeInTheDocument();
    expect(screen.getByText('Review & Export')).toBeInTheDocument();
    expect(await screen.findByText('1 jobs')).toBeInTheDocument();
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

  it('keeps work history and global bullet selection independent and updates summary counters', async () => {
    const user = userEvent.setup();
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    expect(await screen.findByText('WorkHistorySelectorCount:2')).toBeInTheDocument();
    expect(screen.getByText('BulletSelectorCount:0')).toBeInTheDocument();
    expect(screen.getByText('2 bullets')).toBeInTheDocument();
    expect(screen.getByText('1 jobs')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Set Global Bullets' }));

    expect(screen.getByText('WorkHistorySelectorCount:2')).toBeInTheDocument();
    expect(screen.getByText('BulletSelectorCount:1')).toBeInTheDocument();
    expect(screen.getByText('3 bullets')).toBeInTheDocument();
    expect(screen.getByText('1 jobs')).toBeInTheDocument();
  });
});
