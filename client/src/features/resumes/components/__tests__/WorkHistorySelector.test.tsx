import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import WorkHistorySelector from '@/features/resumes/components/WorkHistorySelector';

const workHistory = [
  {
    id: 'job-1',
    company: 'Acme',
    title: 'Engineer',
    startDate: '2022-01-01',
    endDate: null,
    userId: 'u1',
    createdAt: '2022-01-01',
    updatedAt: '2022-01-01',
    bullets: [
      { id: 'b1', text: 'Bullet 1', strength: 5 },
      { id: 'b2', text: 'Bullet 2', strength: 4 },
    ],
  },
  {
    id: 'job-2',
    company: 'Beta',
    title: 'Developer',
    startDate: '2021-01-01',
    endDate: '2021-12-31',
    userId: 'u1',
    createdAt: '2021-01-01',
    updatedAt: '2021-12-31',
    bullets: [{ id: 'b3', text: 'Bullet 3', strength: 3 }],
  },
];

describe('WorkHistorySelector', () => {
  it('supports deterministic checked and indeterminate job-level transitions', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();

    const { rerender } = render(
      <WorkHistorySelector
        selectedBulletIds={['b1']}
        onSelectionChange={onSelectionChange}
        sectionVisible
        workHistory={workHistory}
      />,
    );

    await screen.findByText('Acme');

    const firstJobCheckbox = screen.getAllByRole('checkbox')[0];
    expect(firstJobCheckbox).toHaveAttribute('data-indeterminate', 'true');

    await user.click(firstJobCheckbox);
    expect(onSelectionChange).toHaveBeenLastCalledWith(['b1', 'b2']);

    rerender(
      <WorkHistorySelector
        selectedBulletIds={['b1', 'b2']}
        onSelectionChange={onSelectionChange}
        sectionVisible
        workHistory={workHistory}
      />,
    );

    await waitFor(() => {
      const checkbox = screen.getAllByRole('checkbox')[0];
      expect(checkbox).toHaveAttribute('data-indeterminate', 'false');
      expect(checkbox).toBeChecked();
    });
  });

  it('hiding a job removes that job bullets from active selection and remains deterministic when toggled repeatedly', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();

    render(
      <WorkHistorySelector
        selectedBulletIds={['b1', 'b2', 'b3']}
        onSelectionChange={onSelectionChange}
        sectionVisible
        workHistory={workHistory}
      />,
    );

    await screen.findByText('Acme');

    await user.click(screen.getByRole('button', { name: 'Hide Acme Engineer' }));
    await user.click(screen.getByRole('button', { name: 'Show Acme Engineer' }));
    await user.click(screen.getByRole('button', { name: 'Hide Acme Engineer' }));

    expect(onSelectionChange).toHaveBeenCalledWith(['b3']);
    expect(onSelectionChange).toHaveBeenLastCalledWith(['b3']);
  });

  it('disables selection controls for hidden jobs and exposes a concise hint', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();

    render(
      <WorkHistorySelector
        selectedBulletIds={['b1', 'b2']}
        onSelectionChange={onSelectionChange}
        sectionVisible
        workHistory={workHistory}
      />,
    );

    await screen.findByText('Acme');

    await user.click(screen.getByRole('button', { name: 'Hide Acme Engineer' }));

    const firstJobCheckbox = screen.getAllByRole('checkbox')[0];
    expect(firstJobCheckbox).toBeDisabled();
    expect(firstJobCheckbox).toHaveAttribute('aria-describedby');
    const disabledCheckboxes = screen.getAllByRole('checkbox').filter((checkbox) => checkbox.hasAttribute('disabled'));
    expect(disabledCheckboxes.length).toBeGreaterThan(0);
    expect(disabledCheckboxes.every((checkbox) => checkbox.hasAttribute('aria-describedby'))).toBe(true);
    expect(disabledCheckboxes.every((checkbox) => checkbox.getAttribute('aria-disabled') === 'true')).toBe(true);
    expect(screen.getByText('Show this role to edit selected bullets.')).toBeInTheDocument();
  });

  it('renders stable focus-target classes for selector controls', async () => {
    const onSelectionChange = vi.fn();

    render(
      <WorkHistorySelector
        selectedBulletIds={[]}
        onSelectionChange={onSelectionChange}
        sectionVisible
        workHistory={workHistory}
      />,
    );

    await screen.findByText('Acme');

    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes.length).toBeGreaterThan(0);
    expect(checkboxes.every((checkbox) => checkbox.classList.contains('work-history-selector-checkbox'))).toBe(true);
  });

  it('expands configured primary job and highlights the newly created bullet row', async () => {
    const onSelectionChange = vi.fn();

    render(
      <WorkHistorySelector
        selectedBulletIds={['b1', 'b2']}
        onSelectionChange={onSelectionChange}
        sectionVisible
        workHistory={workHistory}
        expandedWorkHistoryId="job-1"
        highlightedBulletId="b2"
      />,
    );

    await screen.findByText('Acme');
    const highlightedRow = await screen.findByText('Bullet 2');
    expect(highlightedRow.closest('li')).toHaveClass('work-history-selector-bullet-highlight');
  });

  it('clears bullet highlight after the temporary confirmation window', async () => {
    const onSelectionChange = vi.fn();

    render(
      <WorkHistorySelector
        selectedBulletIds={['b1', 'b2']}
        onSelectionChange={onSelectionChange}
        sectionVisible
        workHistory={workHistory}
        expandedWorkHistoryId="job-1"
        highlightedBulletId="b2"
        highlightDurationMs={200}
      />,
    );

    await screen.findByText('Acme');
    const highlightedRow = await screen.findByText('Bullet 2');
    expect(highlightedRow.closest('li')).toHaveClass('work-history-selector-bullet-highlight');
    await waitFor(() => {
      expect(screen.getByText('Bullet 2').closest('li')).not.toHaveClass(
        'work-history-selector-bullet-highlight',
      );
    });
  });

  it('toggles individual bullet selection from the work history list', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();

    render(
      <WorkHistorySelector
        selectedBulletIds={['b1']}
        onSelectionChange={onSelectionChange}
        sectionVisible
        workHistory={workHistory}
      />,
    );

    await screen.findByText('Acme');
    await user.click(screen.getByText('Acme'));

    const bulletRow = await screen.findByText('Bullet 2');
    const bulletCheckbox = within(bulletRow.closest('li') as HTMLElement).getByRole('checkbox');
    await user.click(bulletCheckbox);

    expect(onSelectionChange).toHaveBeenLastCalledWith(['b1', 'b2']);
  });
});
