import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import BuildResumeWorkflow from '../BuildResumeWorkflow';

vi.mock('../../../../../app/hooks', () => ({
  useAppDispatch: vi.fn(() => vi.fn()),
}));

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
  useCreateBulletMutation: vi.fn(() => [vi.fn().mockReturnValue({ unwrap: vi.fn() })]),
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

vi.mock('../../../../bullets/components/BulletForm', () => ({
  default: ({
    open,
    onClose,
    onDirtyChange,
  }: {
    open: boolean;
    onClose: () => void;
    onDirtyChange?: (isDirty: boolean) => void;
  }) =>
    open ? (
      <div role="dialog" aria-label="Add New Bullet Dialog">
        <p>Add New Bullet Dialog</p>
        <button type="button" onClick={() => onDirtyChange?.(true)}>
          Mark Bullet Form Dirty
        </button>
        <button type="button" onClick={() => onDirtyChange?.(false)}>
          Mark Bullet Form Clean
        </button>
        <button type="button" onClick={onClose}>
          Request Close Bullet Dialog
        </button>
      </div>
    ) : null,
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

  it('adds explanatory hints for ambiguous disabled workflow controls', async () => {
    const user = userEvent.setup();
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    const backButton = screen.getByRole('button', { name: 'Back' });
    expect(backButton).toBeDisabled();
    expect(backButton).toHaveAttribute('aria-describedby');
    expect(backButton).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('Back is unavailable on the first step.')).toBeInTheDocument();

    const upcomingStepButton = screen.getByRole('button', { name: /Step 3 Review & Export Upcoming/i });
    expect(upcomingStepButton).toBeDisabled();
    expect(upcomingStepButton).toHaveAttribute('aria-describedby');
    expect(upcomingStepButton).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('Complete previous steps to unlock Organize Sections.')).toBeInTheDocument();
    expect(screen.getByText('Complete previous steps to unlock Review & Export.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));

    const nextButton = screen.getByRole('button', { name: 'Next' });
    expect(nextButton).toBeDisabled();
    expect(nextButton).toHaveAttribute('aria-describedby');
    expect(nextButton).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('Next is unavailable on the final step.')).toBeInTheDocument();
  });

  it('exposes stable focus-target classes for rail and footer controls', () => {
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    const railButtons = screen.getAllByRole('button', { name: /Step \d/i });
    expect(railButtons.length).toBeGreaterThan(0);
    expect(railButtons.every((button) => button.classList.contains('workflow-step-control'))).toBe(true);

    expect(screen.getByRole('button', { name: 'Back' })).toHaveClass('workflow-footer-back');
    expect(screen.getByRole('button', { name: 'Next' })).toHaveClass('workflow-footer-next');
  });

  it('uses work history bullet selection for progress counters', async () => {
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    expect(await screen.findByText('WorkHistorySelectorCount:2')).toBeInTheDocument();
    expect(screen.getByText('2 bullets')).toBeInTheDocument();
    expect(screen.getByText('1 jobs')).toBeInTheDocument();
  });

  it('shows Add New Bullet trigger in Select Content without route-change link', () => {
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    expect(screen.getByRole('button', { name: 'Add New Bullet' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Add New Bullet' })).not.toBeInTheDocument();
  });

  it('opens in-flow bullet dialog from Select Content trigger', async () => {
    const user = userEvent.setup();
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    await user.click(screen.getByRole('button', { name: 'Add New Bullet' }));

    expect(screen.getByRole('dialog', { name: 'Add New Bullet Dialog' })).toBeInTheDocument();
    expect(screen.getByText('Add New Bullet Dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Select Content' })).toBeInTheDocument();
  });

  it('disables workflow footer navigation while create dialog is open', async () => {
    const user = userEvent.setup();
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    await user.click(screen.getByRole('button', { name: 'Add New Bullet' }));

    const backButton = screen.getByRole('button', { name: 'Back' });
    const nextButton = screen.getByRole('button', { name: 'Next' });
    expect(backButton).toBeDisabled();
    expect(backButton).toHaveAttribute('aria-disabled', 'true');
    expect(nextButton).toBeDisabled();
    expect(nextButton).toHaveAttribute('aria-disabled', 'true');
  });

  it('closes clean create dialog without discard confirmation', async () => {
    const user = userEvent.setup();
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    await user.click(screen.getByRole('button', { name: 'Add New Bullet' }));
    await user.click(screen.getByRole('button', { name: 'Mark Bullet Form Clean' }));
    await user.click(screen.getByRole('button', { name: 'Request Close Bullet Dialog' }));

    expect(screen.queryByRole('dialog', { name: 'Discard bullet edits?' })).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'Add New Bullet Dialog' })).not.toBeInTheDocument();
  });

  it('requires discard confirmation before closing dirty create dialog', async () => {
    const user = userEvent.setup();
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    await user.click(screen.getByRole('button', { name: 'Add New Bullet' }));
    await user.click(screen.getByRole('button', { name: 'Mark Bullet Form Dirty' }));
    await user.click(screen.getByRole('button', { name: 'Request Close Bullet Dialog' }));

    expect(screen.getByRole('dialog', { name: 'Discard bullet edits?' })).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Add New Bullet Dialog' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Keep editing' }));
    expect(screen.queryByRole('dialog', { name: 'Discard bullet edits?' })).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Add New Bullet Dialog' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Request Close Bullet Dialog' }));
    await user.click(screen.getByRole('button', { name: 'Discard changes' }));
    expect(screen.queryByRole('dialog', { name: 'Discard bullet edits?' })).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'Add New Bullet Dialog' })).not.toBeInTheDocument();
  });
});
