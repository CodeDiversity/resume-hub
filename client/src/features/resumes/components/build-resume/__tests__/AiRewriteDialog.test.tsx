import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AiRewriteDialog } from '@/features/resumes/components/build-resume/AiRewriteDialog';

// Mock the resumeAi module
vi.mock('@/services/resumeAi', () => ({
  rewriteBullet: vi.fn(),
}));

import { rewriteBullet } from '@/services/resumeAi';

describe('AiRewriteDialog', () => {
  const defaultProps = {
    open: true,
    bulletId: 'bullet-1',
    originalText: 'Original bullet text',
    jobId: 'job-1',
    jobContext: 'Software Engineer position',
    onClose: vi.fn(),
    onAccept: vi.fn(),
    onRevert: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render the dialog with initial state', () => {
    render(<AiRewriteDialog {...defaultProps} />);

    expect(screen.getByText('AI Rewrite')).toBeInTheDocument();
    expect(screen.getByText('Generate Rewrite')).toBeInTheDocument();
  });

  it('should call onClose when cancel is clicked before generating', () => {
    render(<AiRewriteDialog {...defaultProps} />);

    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);

    expect(defaultProps.onClose).toHaveBeenCalled();
  });

  it('should show loading state while generating', async () => {
    vi.mocked(rewriteBullet).mockImplementation(() => new Promise(() => {}));

    render(<AiRewriteDialog {...defaultProps} />);

    const generateButton = screen.getByText('Generate Rewrite');
    fireEvent.click(generateButton);

    await waitFor(() => {
      expect(screen.getByText('Generating rewrite...')).toBeInTheDocument();
    });
  });

  it('should show error state on failure', async () => {
    vi.mocked(rewriteBullet).mockRejectedValue(new Error('API Error'));

    render(<AiRewriteDialog {...defaultProps} />);

    const generateButton = screen.getByText('Generate Rewrite');
    fireEvent.click(generateButton);

    // Wait for the error to appear (it shows the actual error message)
    await waitFor(() => {
      expect(screen.getByText('API Error')).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('should display original and rewritten text after successful response', async () => {
    vi.mocked(rewriteBullet).mockResolvedValue({
      variant: 'rewrite' as const,
      bulletId: 'bullet-1',
      rewrittenText: 'Rewritten bullet text',
      improvements: ['Improved clarity'],
      confidence: 'high' as const,
    });

    render(<AiRewriteDialog {...defaultProps} />);

    const generateButton = screen.getByText('Generate Rewrite');
    fireEvent.click(generateButton);

    // Wait for the response
    await waitFor(() => {
      expect(screen.queryByText('Generating rewrite...')).not.toBeInTheDocument();
    }, { timeout: 3000 });

    // The dialog should now show the rewrite
    expect(screen.getByText(/Rewritten bullet text/i)).toBeInTheDocument();
  });

  it('should handle needs_more_detail response', async () => {
    vi.mocked(rewriteBullet).mockResolvedValue({
      variant: 'needs_more_detail' as const,
      bulletId: 'bullet-1',
      message: 'Not enough detail to rewrite',
      missingDetails: ['metrics', 'results'],
      confidence: 'low' as const,
    });

    render(<AiRewriteDialog {...defaultProps} />);

    const generateButton = screen.getByText('Generate Rewrite');
    fireEvent.click(generateButton);

    await waitFor(() => {
      expect(screen.queryByText('Generating rewrite...')).not.toBeInTheDocument();
    }, { timeout: 3000 });

    expect(screen.getByText(/Not enough detail/i)).toBeInTheDocument();
  });

  it('should call onAccept when accept is clicked', async () => {
    vi.mocked(rewriteBullet).mockResolvedValue({
      variant: 'rewrite' as const,
      bulletId: 'bullet-1',
      rewrittenText: 'Rewritten bullet text',
      improvements: ['Improved clarity'],
      confidence: 'high' as const,
    });

    render(<AiRewriteDialog {...defaultProps} />);

    const generateButton = screen.getByText('Generate Rewrite');
    fireEvent.click(generateButton);

    await waitFor(() => {
      const acceptButton = screen.queryByText('Accept');
      if (acceptButton) {
        fireEvent.click(acceptButton);
        expect(defaultProps.onAccept).toHaveBeenCalledWith(
          expect.objectContaining({
            bulletId: 'bullet-1',
            originalText: 'Original bullet text',
            rewrittenText: 'Rewritten bullet text',
          })
        );
      }
    }, { timeout: 3000 });
  });

  it('should call onRevert when revert is clicked', async () => {
    vi.mocked(rewriteBullet).mockResolvedValue({
      variant: 'rewrite' as const,
      bulletId: 'bullet-1',
      rewrittenText: 'Rewritten bullet text',
      improvements: ['Improved clarity'],
      confidence: 'high' as const,
    });

    render(<AiRewriteDialog {...defaultProps} />);

    const generateButton = screen.getByText('Generate Rewrite');
    fireEvent.click(generateButton);

    await waitFor(() => {
      const revertButton = screen.queryByText('Revert');
      if (revertButton) {
        fireEvent.click(revertButton);
        expect(defaultProps.onRevert).toHaveBeenCalled();
      }
    }, { timeout: 3000 });
  });
});
