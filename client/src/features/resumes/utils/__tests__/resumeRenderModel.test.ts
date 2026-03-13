import { describe, expect, it } from 'vitest';

import { buildResumeRenderModel, WORK_HISTORY_TITLE } from '@/features/resumes/utils/resumeRenderModel';
import type { Skill } from '@/services/skills';
import type { Project } from '@/services/projects';

const bullets = [
  { id: 'b-1', text: 'Built feature A', strength: 5, userId: 'u1', tags: [], createdAt: '', updatedAt: '' },
  { id: 'b-2', text: 'Improved reliability', strength: 4, userId: 'u1', tags: [], createdAt: '', updatedAt: '' },
  { id: 'wh-1', text: 'Reduced costs', strength: 5, userId: 'u1', tags: [], createdAt: '', updatedAt: '' },
  { id: 'wh-2', text: 'Led migration', strength: 5, userId: 'u1', tags: [], createdAt: '', updatedAt: '' },
];

describe('buildResumeRenderModel', () => {
  it('excludes hidden sections and preserves configured visible order', () => {
    const model = buildResumeRenderModel({
      sections: [
        { title: 'Skills', bulletIds: [], visible: false, type: 'skills' },
        { title: 'Experience', bulletIds: ['b-1'], visible: true, type: 'experience' },
        { title: 'Work Experience', bulletIds: ['wh-1'], visible: true, type: 'work-history' },
        { title: 'Projects', bulletIds: ['b-2'], visible: true, type: 'projects' },
      ],
      bullets,
      workHistory: [],
    });

    expect(model.visibleSections.map((section) => section.title)).toEqual([
      'Experience',
      WORK_HISTORY_TITLE,
      'Projects',
    ]);
  });

  it('filters work history jobs and bullets by selected Work History bullet IDs', () => {
    const model = buildResumeRenderModel({
      sections: [
        { title: WORK_HISTORY_TITLE, bulletIds: ['wh-2'], visible: true, type: 'work-history' },
      ],
      bullets,
      workHistory: [
        {
          id: 'job-1',
          company: 'Acme',
          title: 'Engineer',
          startDate: '2020-01-01',
          endDate: null,
          userId: 'u1',
          createdAt: '',
          updatedAt: '',
          bullets: [
            { id: 'wh-1', text: 'Reduced costs', strength: 5, userId: 'u1', tags: [], createdAt: '', updatedAt: '' },
            { id: 'wh-2', text: 'Led migration', strength: 4, userId: 'u1', tags: [], createdAt: '', updatedAt: '' },
          ],
        },
        {
          id: 'job-2',
          company: 'Beta',
          title: 'Developer',
          startDate: '2019-01-01',
          endDate: null,
          userId: 'u1',
          createdAt: '',
          updatedAt: '',
          bullets: [{ id: 'wh-1', text: 'Reduced costs', strength: 5, userId: 'u1', tags: [], createdAt: '', updatedAt: '' }],
        },
      ],
    });

    expect(model.workHistory).toHaveLength(1);
    expect(model.workHistory[0]?.id).toBe('job-1');
    expect(model.workHistory[0]?.bullets.map((bullet) => bullet.id)).toEqual(['wh-2']);
  });

  it('maps regular section bullets from selected IDs only', () => {
    const model = buildResumeRenderModel({
      sections: [
        { title: 'Experience', bulletIds: ['b-1', 'missing-id'], visible: true, type: 'experience' },
      ],
      bullets,
      workHistory: [],
    });

    expect(model.sectionBullets.get('Experience')?.map((bullet) => bullet.id)).toEqual(['b-1']);
  });

  it('dedupes section bullet IDs to keep preview/pdf parity deterministic', () => {
    const model = buildResumeRenderModel({
      sections: [
        { title: 'Experience', bulletIds: ['b-1', 'b-1', 'b-2'], visible: true, type: 'experience' },
      ],
      bullets,
      workHistory: [],
    });

    expect(model.sectionBullets.get('Experience')?.map((bullet) => bullet.id)).toEqual(['b-1', 'b-2']);
  });

  it('filters skills by selected IDs when Skills section is present', () => {
    const skills: Skill[] = [
      { id: 's-1', name: 'React' },
      { id: 's-2', name: 'TypeScript' },
    ] as Skill[];
    const model = buildResumeRenderModel({
      sections: [
        { title: 'Skills', bulletIds: ['s-1'], visible: true, type: 'skills' },
      ],
      bullets: [],
      skills,
    });

    expect(model.skills).toHaveLength(1);
    expect(model.skills[0].id).toBe('s-1');
  });

  it('filters projects by selected IDs when Projects section is present', () => {
    const projects: Project[] = [
      { id: 'p-1', name: 'Project Alpha' },
      { id: 'p-2', name: 'Project Beta' },
    ] as Project[];
    const model = buildResumeRenderModel({
      sections: [
        { title: 'Projects', bulletIds: ['p-2'], visible: true, type: 'projects' },
      ],
      bullets: [],
      projects,
    });

    expect(model.projects).toHaveLength(1);
    expect(model.projects[0].id).toBe('p-2');
  });
});
