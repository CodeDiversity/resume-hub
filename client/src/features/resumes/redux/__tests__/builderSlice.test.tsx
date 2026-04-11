import { describe, it, expect } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import builderReducer, {
  updateCoverLetterDraft,
  resetBuilder,
} from '@/features/resumes/redux/builderSlice';
import { createEmptyCoverLetterDraft } from '@/features/resumes/components/build-resume/types';

describe('builderSlice', () => {
  describe('updateCoverLetterDraft', () => {
    const createTestStore = () =>
      configureStore({
        reducer: {
          builder: builderReducer,
        },
      });

    it('updateCoverLetterDraft with { enabled: false } sets enabled to false', () => {
      const store = createTestStore();

      // First set enabled to true
      store.dispatch(updateCoverLetterDraft({ enabled: true }));
      expect(store.getState().builder.coverLetter.enabled).toBe(true);

      // Then set enabled to false
      store.dispatch(updateCoverLetterDraft({ enabled: false }));
      expect(store.getState().builder.coverLetter.enabled).toBe(false);
    });

    it('updateCoverLetterDraft with { enabled: true } sets enabled to true', () => {
      const store = createTestStore();

      // Initial state has enabled: false
      expect(store.getState().builder.coverLetter.enabled).toBe(false);

      // Dispatch enabled: true
      store.dispatch(updateCoverLetterDraft({ enabled: true }));
      expect(store.getState().builder.coverLetter.enabled).toBe(true);
    });

    it('updateCoverLetterDraft preserves other fields when updating partial', () => {
      const store = createTestStore();

      // Set initial state with some values
      store.dispatch(updateCoverLetterDraft({
        enabled: true,
        templateId: 'template-1',
        templateName: 'Technical Cover Letter',
        category: 'Technical',
      }));

      // Update just the templateName
      store.dispatch(updateCoverLetterDraft({
        templateName: 'Updated Cover Letter',
      }));

      const state = store.getState().builder.coverLetter;
      expect(state.enabled).toBe(true);
      expect(state.templateId).toBe('template-1');
      expect(state.templateName).toBe('Updated Cover Letter');
      expect(state.category).toBe('Technical');
    });

    it('updateCoverLetterDraft does not automatically set dirty when content is updated', () => {
      const store = createTestStore();

      // Initial dirty is false
      expect(store.getState().builder.coverLetter.dirty).toBe(false);

      // Update content
      store.dispatch(updateCoverLetterDraft({
        content: {
          salutation: 'Dear Hiring Manager',
          opening: 'I am excited to apply',
          body: ['I have 5 years of experience'],
          closing: 'Thank you for your consideration',
          signature: 'Best regards',
        },
      }));

      // Note: The reducer does not automatically set dirty - caller should set it explicitly
      // This test documents actual behavior (not auto-setting dirty)
      expect(store.getState().builder.coverLetter.dirty).toBe(false);
      expect(store.getState().builder.coverLetter.content.salutation).toBe('Dear Hiring Manager');
    });

    it('updateCoverLetterDraft merges content fields correctly', () => {
      const store = createTestStore();

      // Set initial content
      store.dispatch(updateCoverLetterDraft({
        content: {
          salutation: 'Dear Hiring Manager',
          opening: '',
          body: [''],
          closing: '',
          signature: '',
        },
      }));

      // Update just the body
      store.dispatch(updateCoverLetterDraft({
        content: {
          body: ['Updated body content'],
        },
      }));

      const content = store.getState().builder.coverLetter.content;
      expect(content.salutation).toBe('Dear Hiring Manager');
      expect(content.body).toEqual(['Updated body content']);
    });

    it('updateCoverLetterDraft with empty partial does not change state', () => {
      const store = createTestStore();

      // Set some initial state
      store.dispatch(updateCoverLetterDraft({ enabled: true }));

      const stateBefore = store.getState().builder.coverLetter;

      // Dispatch empty update
      store.dispatch(updateCoverLetterDraft({}));

      const stateAfter = store.getState().builder.coverLetter;
      expect(stateAfter.enabled).toBe(stateBefore.enabled);
    });

    it('updateCoverLetterDraft can be chained with other actions', () => {
      const store = createTestStore();

      // Chain multiple updates
      store.dispatch(updateCoverLetterDraft({ enabled: true }));
      store.dispatch(updateCoverLetterDraft({ templateId: 'template-1' }));
      store.dispatch(updateCoverLetterDraft({ dirty: true }));

      const state = store.getState().builder.coverLetter;
      expect(state.enabled).toBe(true);
      expect(state.templateId).toBe('template-1');
      expect(state.dirty).toBe(true);
    });

    it('resetBuilder clears coverLetter to initial state', () => {
      const store = createTestStore();

      // Set some state
      store.dispatch(updateCoverLetterDraft({
        enabled: true,
        templateId: 'template-1',
        dirty: true,
      }));

      // Reset
      store.dispatch(resetBuilder());

      const initialDraft = createEmptyCoverLetterDraft();
      const state = store.getState().builder.coverLetter;
      expect(state.enabled).toBe(initialDraft.enabled);
      expect(state.templateId).toBe(initialDraft.templateId);
      expect(state.dirty).toBe(initialDraft.dirty);
    });
  });
});
