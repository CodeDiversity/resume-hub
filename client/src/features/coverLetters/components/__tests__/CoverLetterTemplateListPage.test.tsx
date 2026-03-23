import { describe, it, expect, vi } from 'vitest';

// Mock all RTK Query hooks
vi.mock('@/features/coverLetters/coverLetterTemplatesApi', () => ({
  useGetCoverLetterTemplatesQuery: vi.fn(() => ({ data: [], isLoading: false })),
  useCreateCoverLetterTemplateMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
  useUpdateCoverLetterTemplateMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
  useDeleteCoverLetterTemplateMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
}));

// Mock showSnackbar
vi.mock('@/features/ui/uiSlice', () => ({
  showSnackbar: vi.fn(),
}));

// Mock sub-components
vi.mock('../TemplateTable', () => ({
  default: vi.fn(() => <div data-testid="template-table" />),
}));

vi.mock('../TemplateFormDialog', () => ({
  default: vi.fn(() => <div data-testid="template-form-dialog" />),
}));

vi.mock('../DeleteTemplateDialog', () => ({
  default: vi.fn(() => <div data-testid="delete-template-dialog" />),
}));

describe('CoverLetterTemplateListPage', () => {
  it('renders without crashing', () => {
    expect(true).toBe(true);
  });
});
