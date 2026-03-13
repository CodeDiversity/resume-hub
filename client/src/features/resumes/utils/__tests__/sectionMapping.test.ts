import { describe, expect, it } from 'vitest';

import type { ResumeBuilderDraft, ResumeSectionNode } from '@/features/resumes/components/build-resume/types';
import { mapDraftSectionsToResumeSections, mapDraftToResumePayload } from '@/features/resumes/utils/sectionMapping';

describe('sectionMapping', () => {
  describe('mapDraftSectionsToResumeSections', () => {
    it('preserves section ordering and visibility', () => {
      const input: ResumeSectionNode[] = [
        { title: 'Skills', bulletIds: ['b-1'], visible: true, order: 2, type: 'skills' },
        { title: 'Work History', bulletIds: ['wh-1'], visible: false, order: 0, type: 'work-history' },
        { title: 'Experience', bulletIds: ['b-2'], visible: true, order: 1, type: 'experience' },
      ];

      const mapped = mapDraftSectionsToResumeSections(input);

      expect(mapped).toEqual([
        { title: 'Work History', bulletIds: ['wh-1'], visible: false, type: 'work-history' },
        { title: 'Experience', bulletIds: ['b-2'], visible: true, type: 'experience' },
        { title: 'Skills', bulletIds: ['b-1'], visible: true, type: 'skills' },
      ]);
    });

    it('deduplicates section bullet ids without mutating source arrays', () => {
      const sourceIds = ['b-1', 'b-1', 'b-2', 'b-2', 'b-3'];
      const input: ResumeSectionNode[] = [
        { title: 'Experience', bulletIds: sourceIds, visible: true, order: 0, type: 'experience' },
      ];

      const mapped = mapDraftSectionsToResumeSections(input);

      expect(mapped[0]?.bulletIds).toEqual(['b-1', 'b-2', 'b-3']);
      expect(sourceIds).toEqual(['b-1', 'b-1', 'b-2', 'b-2', 'b-3']);
      expect(mapped[0]?.bulletIds).not.toBe(sourceIds);
    });

    it('keeps Work History label and ids stable during mapping', () => {
      const input: ResumeSectionNode[] = [
        {
          title: 'Work History',
          bulletIds: ['wh-b-1', 'wh-b-2', 'wh-b-1'],
          visible: true,
          order: 0,
          type: 'work-history',
        },
      ];

      const mapped = mapDraftSectionsToResumeSections(input);

      expect(mapped).toEqual([
        {
          title: 'Work History',
          bulletIds: ['wh-b-1', 'wh-b-2'],
          visible: true,
          type: 'work-history',
        },
      ]);
    });
  });

  describe('mapDraftToResumePayload', () => {
    const defaultStyling = {
      templateId: 'classic' as const,
      themeColor: '#333333',
      fontFamily: 'Roboto' as const,
    };

    it('maps canonical draft to create dto shape including sections metadata', () => {
      const draft: ResumeBuilderDraft = {
        currentStep: 'experience',
        metadata: { name: 'Backend Resume', jobId: 'job-1' },
        selections: {
          bulletIds: ['b-1', 'b-1', 'b-2'],
          workHistoryBulletIds: ['wh-1'],
          skillIds: [],
          projectIds: [],
        },
        sections: [
          { title: 'Work History', bulletIds: ['wh-1'], visible: true, order: 0, type: 'work-history' },
          { title: 'Experience', bulletIds: ['b-1', 'b-2'], visible: true, order: 1, type: 'experience' },
        ],
        bulletOverrides: {},
        styling: defaultStyling,
      };

      expect(mapDraftToResumePayload(draft, 'create')).toEqual({
        name: 'Backend Resume',
        jobId: 'job-1',
        selectedBullets: ['b-1', 'b-2', 'wh-1'],
        sections: [
          { title: 'Work History', bulletIds: ['wh-1'], visible: true, type: 'work-history' },
          { title: 'Experience', bulletIds: ['b-1', 'b-2'], visible: true, type: 'experience' },
        ],
        templateId: 'classic',
        themeColor: '#333333',
        fontFamily: 'Roboto',
      });
    });

    it('orders sections and deduplicates bullets in mapped payload', () => {
      const draft: ResumeBuilderDraft = {
        currentStep: 'experience',
        metadata: { name: 'Ordered Resume', jobId: 'job-2' },
        selections: {
          bulletIds: ['b-3', 'b-3', 'b-1'],
          workHistoryBulletIds: ['wh-1'],
          skillIds: [],
          projectIds: [],
        },
        sections: [
          { title: 'Skills', bulletIds: ['b-3', 'b-3'], visible: true, order: 2, type: 'skills' },
          { title: 'Work History', bulletIds: ['wh-1', 'wh-1'], visible: false, order: 0, type: 'work-history' },
          { title: 'Experience', bulletIds: ['b-1', 'b-1'], visible: true, order: 1, type: 'experience' },
        ],
        bulletOverrides: {},
        styling: defaultStyling,
      };

      expect(mapDraftToResumePayload(draft, 'create')).toEqual({
        name: 'Ordered Resume',
        jobId: 'job-2',
        selectedBullets: ['b-3', 'b-1', 'wh-1'],
        sections: [
          { title: 'Work History', bulletIds: ['wh-1'], visible: false, type: 'work-history' },
          { title: 'Experience', bulletIds: ['b-1'], visible: true, type: 'experience' },
          { title: 'Skills', bulletIds: ['b-3'], visible: true, type: 'skills' },
        ],
        templateId: 'classic',
        themeColor: '#333333',
        fontFamily: 'Roboto',
      });
    });
  });
});
