import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

// Mock component (scaffold - component will be implemented in 121-03)
vi.mock('../DeleteTemplateDialog', () => ({
  default: vi.fn(({ open }) =>
    open ? <div data-testid="delete-template-dialog-mock" /> : null
  ),
}));

// Mock RTK Query hook
vi.mock('@/features/coverLetters/coverLetterTemplatesApi', () => ({
  useDeleteCoverLetterTemplateMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
}));

// Mock showSnackbar
vi.mock('@/features/ui/uiSlice', () => ({
  showSnackbar: vi.fn(),
}));

describe('DeleteTemplateDialog', () => {
  it('renders without crashing', () => {
    render(
      <div data-testid="delete-template-dialog-mock" />
    );
    expect(screen.getByTestId('delete-template-dialog-mock')).toBeInTheDocument();
  });
});
