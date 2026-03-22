import { describe, it, expect, vi, beforeEach } from 'vitest';
import { coverLetterTemplatesApi } from '../coverLetterTemplatesApi';

// Type matching CoverLetterTemplate per D-01, D-03, D-05
const mockTemplate = {
  id: 'template-123',
  name: 'Technical Application',
  userId: 'user-123',
  category: 'Technical',
  content: {
    salutation: 'Dear Hiring Manager,',
    opening: 'I am excited to apply...',
    body: ['I have 5 years of experience...'],
    closing: 'Thank you for your consideration.',
    signature: 'Best regards',
  },
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

// Stub tests for RTK Query API
describe('coverLetterTemplatesApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', vi.fn());
  });

  // NOTE: These are STUBS - placeholder tests that will be implemented in Plan 02
  describe('getCoverLetterTemplates', () => {
    it.todo('should fetch all templates for user (CL-02)');
  });

  describe('createCoverLetterTemplate', () => {
    it.todo('should create a new template (CL-01)');
    it.todo('should invalidate cache on create');
  });

  describe('updateCoverLetterTemplate', () => {
    it.todo('should update an existing template (CL-03)');
    it.todo('should invalidate cache on update');
  });

  describe('deleteCoverLetterTemplate', () => {
    it.todo('should delete a template (CL-04)');
    it.todo('should invalidate cache on delete');
  });
});
