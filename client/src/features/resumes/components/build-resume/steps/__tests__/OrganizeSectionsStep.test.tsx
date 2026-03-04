import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import OrganizeSectionsStep from '@/features/resumes/components/build-resume/steps/OrganizeSectionsStep';
import type { ResumeSectionNode } from '@/features/resumes/components/build-resume/types';

vi.mock('../../../WorkHistorySelector', () => ({
  default: ({
    selectedBulletIds,
    onSelectionChange,
  }: {
    selectedBulletIds: string[];
    onSelectionChange: (ids: string[]) => void;
  }) => (
    <div>
      <div>WH:{selectedBulletIds.join(',')}</div>
      <button type="button" onClick={() => onSelectionChange(['wh-1'])}>
        Choose WH Bullet
      </button>
    </div>
  ),
}));

const baseSections: ResumeSectionNode[] = [
  { title: 'Experience', bulletIds: ['exp-1'], visible: true, order: 0, type: 'experience' },
  { title: 'Projects', bulletIds: ['proj-1'], visible: true, order: 1, type: 'projects' },
  { title: 'Work History', bulletIds: ['wh-1', 'wh-2'], visible: true, order: 2, type: 'work-history' },
];

describe('OrganizeSectionsStep', () => {
  it('reorders sections and preserves deterministic order indexes', async () => {
    const user = userEvent.setup();
    const onSectionsChange = vi.fn();

    render(
      <OrganizeSectionsStep
        sections={baseSections}
        selectedWorkHistoryBulletIds={['wh-1', 'wh-2']}
        onSectionsChange={onSectionsChange}
        onSelectedWorkHistoryBulletIdsChange={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Move Projects up' }));

    expect(onSectionsChange).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ title: 'Projects', order: 0 }),
        expect.objectContaining({ title: 'Experience', order: 1 }),
        expect.objectContaining({ title: 'Work History', order: 2 }),
      ]),
    );
  });

  it('hiding work history clears work history bullets from downstream state', async () => {
    const user = userEvent.setup();
    const onSectionsChange = vi.fn();
    const onSelectedWorkHistoryBulletIdsChange = vi.fn();

    render(
      <OrganizeSectionsStep
        sections={baseSections}
        selectedWorkHistoryBulletIds={['wh-1', 'wh-2']}
        onSectionsChange={onSectionsChange}
        onSelectedWorkHistoryBulletIdsChange={onSelectedWorkHistoryBulletIdsChange}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Hide Work History section' }));

    expect(onSelectedWorkHistoryBulletIdsChange).toHaveBeenCalledWith([]);
    expect(onSectionsChange).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ title: 'Work History', visible: false, bulletIds: [] }),
      ]),
    );
  });
});
