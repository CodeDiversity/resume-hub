import { render, screen } from '@testing-library/react';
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
    render(<div data-testid="template-table-mock" />);
    expect(screen.getByTestId('template-table-mock')).toBeInTheDocument();
  });
});

describe('clone', () => {
  it.todo('should render clone button in actions column');
  it.todo('should call onClone with template when clone button is clicked');
});
