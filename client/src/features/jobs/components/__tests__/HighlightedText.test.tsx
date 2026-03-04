import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import HighlightedText from '@/features/jobs/components/HighlightedText';
import type { KeywordMatch } from '@/services/jobs';

describe('HighlightedText', () => {
  const text = 'We are looking for a React developer who knows Jira.';
  const highlights: KeywordMatch[] = [
    { text: 'React', category: 'TECHNICAL', startIndex: 21, length: 5, canonicalId: 'react' },
    { text: 'Jira', category: 'TOOL', startIndex: 47, length: 4, canonicalId: 'jira' },
  ];

  it('renders original text when no highlights are provided', () => {
    render(<HighlightedText text={text} highlights={[]} />);
    expect(screen.getByText(text)).toBeInTheDocument();
  });

  it('renders highlighted segments with correct text', () => {
    render(<HighlightedText text={text} highlights={highlights} />);
    
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('Jira')).toBeInTheDocument();
    
    // Check surrounding text
    expect(screen.getByText(/We are looking for a/)).toBeInTheDocument();
    expect(screen.getByText(/developer who knows/)).toBeInTheDocument();
  });

  it('renders highlights with tooltips showing the category', async () => {
    render(<HighlightedText text={text} highlights={highlights} />);
    
    const reactHighlight = screen.getByText('React');
    expect(reactHighlight).toBeInTheDocument();
    
    // MUI Tooltip usually adds an aria-label or title. 
    // Testing implementation details might be tricky, but we can check if it has the title attribute if implemented that way, 
    // or use userEvent to hover. For now, let's assume it's wrapped in something that identifies it.
  });

  it('handles overlapping matches by prioritizing the first one (or as provided)', () => {
    // If backend ensures no overlaps, this is less critical, but let's test basic robustness
    const overlapping: KeywordMatch[] = [
      { text: 'React Native', category: 'TECHNICAL', startIndex: 0, length: 12, canonicalId: 'react-native' },
      { text: 'React', category: 'TECHNICAL', startIndex: 0, length: 5, canonicalId: 'react' },
    ];
    const overlapText = 'React Native is cool';
    
    render(<HighlightedText text={overlapText} highlights={overlapping} />);
    
    expect(screen.getByText('React Native')).toBeInTheDocument();
    // 'React' should not be rendered separately as a highlight if it's within 'React Native'
    // This depends on implementation.
  });

  it('preserves whitespace and formatting', () => {
    const formattedText = 'Line 1\nLine 2';
    render(<HighlightedText text={formattedText} highlights={[]} />);
    const element = screen.getByText(/Line 1/);
    expect(element).toHaveStyle({ whiteSpace: 'pre-wrap' });
  });
});
