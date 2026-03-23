import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AiCoverLetterAssistDialog } from '../AiCoverLetterAssistDialog';
import type { CoverLetterContent } from '../../types/coverLetter';

// Mock the AI transport
vi.mock('../../coverLetterAi', () => ({
  extractKeywords: vi.fn(),
  generateDraft: vi.fn(),
}));

const mockCoverLetterContent: CoverLetterContent = {
  salutation: 'Dear Hiring Manager,',
  opening: 'I am excited to apply for the position.',
  body: ['I have extensive experience in software development.'],
  closing: 'Thank you for your consideration.',
  signature: 'Best regards',
};

describe('AiCoverLetterAssistDialog', () => {
  const defaultProps = {
    open: true,
    onClose: vi.fn(),
    templateBlocks: mockCoverLetterContent,
    jobDescription: 'We are looking for a software engineer with experience in TypeScript and React.',
    jobTitle: 'Software Engineer',
    company: 'Acme Corp',
    resumeBullets: ['Led a team of 5 engineers', 'Delivered 10+ projects'],
    onAcceptDraft: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders dialog with two sections when open', () => {
      render(<AiCoverLetterAssistDialog {...defaultProps} />);

      expect(screen.getByText('AI Cover Letter Assist')).toBeInTheDocument();
      expect(screen.getByText('Help me start')).toBeInTheDocument();
      expect(screen.getByText('Write a draft')).toBeInTheDocument();
    });

    it('renders "Need help?" section with Get suggestions button', () => {
      render(<AiCoverLetterAssistDialog {...defaultProps} />);

      expect(screen.getByText('Get suggestions')).toBeInTheDocument();
    });

    it('renders "Write a draft" section with Generate draft button', () => {
      render(<AiCoverLetterAssistDialog {...defaultProps} />);

      expect(screen.getByText('Generate draft')).toBeInTheDocument();
    });
  });

  describe('Help me start', () => {
    it('calls extractKeywords when Get suggestions is clicked', async () => {
      const { extractKeywords } = await import('../../coverLetterAi');
      vi.mocked(extractKeywords).mockResolvedValue({
        keywords: ['TypeScript', 'React'],
        suggestions: ['strong communication skills'],
      });

      render(<AiCoverLetterAssistDialog {...defaultProps} />);

      const button = screen.getByText('Get suggestions');
      await userEvent.click(button);

      expect(extractKeywords).toHaveBeenCalledWith(defaultProps.jobDescription);
    });

    it('displays keywords as chips after extraction', async () => {
      const { extractKeywords } = await import('../../coverLetterAi');
      vi.mocked(extractKeywords).mockResolvedValue({
        keywords: ['TypeScript', 'React'],
        suggestions: ['strong communication skills'],
      });

      render(<AiCoverLetterAssistDialog {...defaultProps} />);

      await userEvent.click(screen.getByText('Get suggestions'));

      expect(await screen.findByText('TypeScript')).toBeInTheDocument();
      expect(await screen.findByText('React')).toBeInTheDocument();
    });
  });

  describe('Write a draft', () => {
    it('calls generateDraft when Generate draft is clicked', async () => {
      const { generateDraft } = await import('../../coverLetterAi');
      vi.mocked(generateDraft).mockResolvedValue({
        content: mockCoverLetterContent,
        confidence: 'high',
      });

      render(<AiCoverLetterAssistDialog {...defaultProps} />);

      const button = screen.getByText('Generate draft');
      await userEvent.click(button);

      expect(generateDraft).toHaveBeenCalledWith({
        templateBlocks: defaultProps.templateBlocks,
        jobDescription: defaultProps.jobDescription,
        jobTitle: defaultProps.jobTitle,
        company: defaultProps.company,
        resumeBullets: defaultProps.resumeBullets,
      });
    });

    it('shows confidence chip after draft generation', async () => {
      const { generateDraft } = await import('../../coverLetterAi');
      vi.mocked(generateDraft).mockResolvedValue({
        content: mockCoverLetterContent,
        confidence: 'high',
      });

      render(<AiCoverLetterAssistDialog {...defaultProps} />);

      await userEvent.click(screen.getByText('Generate draft'));

      expect(await screen.findByText('Confidence: high')).toBeInTheDocument();
    });

    it('accepts draft and calls onAcceptDraft', async () => {
      const { generateDraft } = await import('../../coverLetterAi');
      vi.mocked(generateDraft).mockResolvedValue({
        content: mockCoverLetterContent,
        confidence: 'high',
      });

      render(<AiCoverLetterAssistDialog {...defaultProps} />);

      await userEvent.click(screen.getByText('Generate draft'));
      await userEvent.click(screen.getByText('Accept Draft'));

      expect(defaultProps.onAcceptDraft).toHaveBeenCalledWith(mockCoverLetterContent);
      expect(defaultProps.onClose).toHaveBeenCalled();
    });
  });
});
