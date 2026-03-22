import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import TemplateFormDialog from '../TemplateFormDialog';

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
      <TemplateFormDialog
        open={true}
        onClose={vi.fn()}
        editingTemplate={null}
      />
    );
  });
});
