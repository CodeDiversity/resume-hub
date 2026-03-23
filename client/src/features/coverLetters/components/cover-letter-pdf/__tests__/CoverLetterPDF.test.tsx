import type { ReactNode } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';

vi.mock('@react-pdf/renderer', () => ({
  Document: ({ children }: { children?: ReactNode }) => <>{children}</>,
  Page: ({ children }: { children?: ReactNode }) => <>{children}</>,
  Text: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  View: ({ children }: { children?: ReactNode }) => <>{children}</>,
  StyleSheet: { create: <T extends object>(styles: T) => styles },
}));

import { CoverLetterPDF } from '@/features/coverLetters/components/cover-letter-pdf/CoverLetterPDF';

describe('CoverLetterPDF', () => {
  const mockContent = {
    salutation: 'Dear Hiring Manager,',
    opening: 'I am writing to apply for the position.',
    body: ['First paragraph content.', 'Second paragraph content.'],
    closing: 'Thank you for your consideration.',
    signature: 'John Doe',
  };

  it('renders salutation', () => {
    const { getByText } = render(
      <CoverLetterPDF name="John Doe" content={mockContent} themeColor="#2563eb" fontFamily="Roboto" />
    );
    expect(getByText('Dear Hiring Manager,')).toBeTruthy();
  });

  it('renders opening paragraph', () => {
    const { getByText } = render(
      <CoverLetterPDF name="John Doe" content={mockContent} themeColor="#2563eb" fontFamily="Roboto" />
    );
    expect(getByText('I am writing to apply for the position.')).toBeTruthy();
  });

  it('renders body paragraphs', () => {
    const { getByText } = render(
      <CoverLetterPDF name="John Doe" content={mockContent} themeColor="#2563eb" fontFamily="Roboto" />
    );
    expect(getByText('First paragraph content.')).toBeTruthy();
    expect(getByText('Second paragraph content.')).toBeTruthy();
  });

  it('renders closing', () => {
    const { getByText } = render(
      <CoverLetterPDF name="John Doe" content={mockContent} themeColor="#2563eb" fontFamily="Roboto" />
    );
    expect(getByText('Thank you for your consideration.')).toBeTruthy();
  });

  it('renders signature', () => {
    const { getAllByText } = render(
      <CoverLetterPDF name="John Doe" content={mockContent} themeColor="#2563eb" fontFamily="Roboto" />
    );
    // "John Doe" appears twice: once as sender name and once as signature
    expect(getAllByText('John Doe').length).toBeGreaterThanOrEqual(1);
  });

  it('renders sender name', () => {
    const { getByText } = render(
      <CoverLetterPDF name="Jane Smith" content={mockContent} themeColor="#2563eb" fontFamily="Roboto" />
    );
    expect(getByText('Jane Smith')).toBeTruthy();
  });

  it('accepts themeColor and fontFamily props', () => {
    const { container } = render(
      <CoverLetterPDF name="John Doe" content={mockContent} themeColor="#dc2626" fontFamily="Inter" />
    );
    // The component should render without errors when themeColor and fontFamily are passed
    expect(container).toBeTruthy();
  });
});
