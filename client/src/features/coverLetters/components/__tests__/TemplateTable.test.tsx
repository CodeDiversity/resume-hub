import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import TemplateTable from '../TemplateTable';

// Mock RTK Query hook
vi.mock('@/features/coverLetters/coverLetterTemplatesApi', () => ({
  useGetCoverLetterTemplatesQuery: vi.fn(),
}));

describe('TemplateTable', () => {
  it('renders without crashing', () => {
    const mockOnEdit = vi.fn();
    const mockOnDelete = vi.fn();
    render(<TemplateTable onEdit={mockOnEdit} onDelete={mockOnDelete} />);
  });
});
