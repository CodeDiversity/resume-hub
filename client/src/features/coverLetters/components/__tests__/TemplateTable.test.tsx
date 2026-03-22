import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';

// Mock component (scaffold - component will be implemented in 121-02)
vi.mock('../TemplateTable', () => ({
  default: vi.fn(() => <div data-testid="template-table-mock" />),
}));

// Mock RTK Query hook
vi.mock('@/features/coverLetters/coverLetterTemplatesApi', () => ({
  useGetCoverLetterTemplatesQuery: vi.fn(),
}));

describe('TemplateTable', () => {
  it('renders without crashing', () => {
    const mockOnEdit = vi.fn();
    const mockOnDelete = vi.fn();
    render(<div data-testid="template-table-mock" />);
  });
});

describe('clone', () => {
  it.todo('should render clone button in actions column');
  it.todo('should call onClone with template when clone button is clicked');
});
