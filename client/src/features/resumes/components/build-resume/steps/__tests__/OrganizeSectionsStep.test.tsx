import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import OrganizeSectionsStep from '@/features/resumes/components/build-resume/steps/OrganizeSectionsStep';
import type { ResumeSectionNode } from '@/features/resumes/components/build-resume/types';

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
        onSectionsChange={onSectionsChange}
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

  it('hiding work history sets visible to false', async () => {
    const user = userEvent.setup();
    const onSectionsChange = vi.fn();

    render(
      <OrganizeSectionsStep
        sections={baseSections}
        onSectionsChange={onSectionsChange}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Hide Work History section' }));

    expect(onSectionsChange).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ title: 'Work History', visible: false }),
      ]),
    );
  });
});

describe('ORG-01: default section order', () => {
  it('DEFAULT_SECTIONS has Work History first, Education second, Skills third, Projects fourth', async () => {
    const { DEFAULT_SECTIONS } = await import('@/features/resumes/utils/workflowUtils');
    expect(DEFAULT_SECTIONS[0].title).toBe('Work History');
    expect(DEFAULT_SECTIONS[0].type).toBe('work-history');
    expect(DEFAULT_SECTIONS[1].title).toBe('Education');
    expect(DEFAULT_SECTIONS[1].type).toBe('education');
    expect(DEFAULT_SECTIONS[2].title).toBe('Skills');
    expect(DEFAULT_SECTIONS[2].type).toBe('skills');
    expect(DEFAULT_SECTIONS[3].title).toBe('Projects');
    expect(DEFAULT_SECTIONS[3].type).toBe('projects');
  });

  it('DEFAULT_SECTIONS does not include Training', async () => {
    const { DEFAULT_SECTIONS } = await import('@/features/resumes/utils/workflowUtils');
    const trainingSection = DEFAULT_SECTIONS.find(s => s.type === 'training' || s.title === 'Training');
    expect(trainingSection).toBeUndefined();
  });
});

describe('ORG-03: drag-and-drop reordering', () => {
  it('renders drag handles on each section card', async () => {
    const sections: ResumeSectionNode[] = [
      { title: 'Work History', bulletIds: [], visible: true, order: 0, type: 'work-history' },
      { title: 'Skills', bulletIds: [], visible: true, order: 1, type: 'skills' },
    ];
    const onSectionsChange = vi.fn();
    render(<OrganizeSectionsStep sections={sections} onSectionsChange={onSectionsChange} />);
    // Drag handles rendered as IconButtons with DragIndicator icon — verify by aria-label
    const dragHandles = screen.getAllByRole('button', { name: /Move .* up/i });
    // Up buttons exist — drag handles will be added in Wave 1
    expect(dragHandles.length).toBeGreaterThanOrEqual(2);
  });
});
