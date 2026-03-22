import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';

// Mock component (scaffold - component will be implemented in 121-02)
vi.mock('../TemplateFormDialog', () => ({
  default: vi.fn(({ open, onClose, editingTemplate }) =>
    open ? <div data-testid="template-form-dialog-mock" /> : null
  ),
}));

// Mock RTK Query hooks
vi.mock('@/features/coverLetters/coverLetterTemplatesApi', () => ({
  useCreateCoverLetterTemplateMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
  useUpdateCoverLetterTemplateMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
}));

// Mock showSnackbar
vi.mock('@/features/ui/uiSlice', () => ({
  showSnackbar: vi.fn(),
}));

describe('TemplateFormDialog', () => {
  it('renders without crashing', () => {
    render(
      <div data-testid="template-form-dialog-mock" />
    );
  });
});

describe('clone mode', () => {
  it.todo('should pre-fill form with cloned template data');
  it.todo('should call createTemplate (not updateTemplate) when saving in clone mode');
  it.todo('should show Template created toast after successful clone save');
});
