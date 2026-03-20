import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import WorkHistorySelector from '@/features/resumes/components/WorkHistorySelector';

// Mock the feature flags config with AI disabled
vi.mock('@/features/feature-flags/config', () => ({
  featureFlags: {
    ai: false,
  },
  flagMetadata: {
    ai: {
      description: 'AI features',
      envKey: 'VITE_AI_ENABLED',
    },
  },
}));

// Mock the useFeatureFlag hook to return false for AI
vi.mock('@/features/feature-flags/useFeatureFlag', () => ({
  useAiEnabled: vi.fn().mockReturnValue(false),
  useFeatureFlag: vi.fn().mockReturnValue(false),
}));

const workHistory = [
  {
    id: 'job-1',
    company: 'Acme Corp',
    title: 'Software Engineer',
    startDate: '2022-01-01',
    endDate: null,
    userId: 'u1',
    createdAt: '2022-01-01',
    updatedAt: '2022-01-01',
    bullets: [
      { id: 'b1', text: 'Bullet 1', strength: 5, userId: 'u1', tags: [], createdAt: '2022-01-01', updatedAt: '2022-01-01' },
      { id: 'b2', text: 'Bullet 2', strength: 4, userId: 'u1', tags: [], createdAt: '2022-01-01', updatedAt: '2022-01-01' },
    ],
  },
  {
    id: 'job-2',
    company: 'Beta Inc',
    title: 'Developer',
    startDate: '2021-01-01',
    endDate: '2021-12-31',
    userId: 'u1',
    createdAt: '2021-01-01',
    updatedAt: '2021-12-31',
    bullets: [{ id: 'b3', text: 'Bullet 3', strength: 3, userId: 'u1', tags: [], createdAt: '2021-01-01', updatedAt: '2021-12-31' }],
  },
];

const workHistoryWithAiOptimized = [
  {
    id: 'job-1',
    company: 'Acme Corp',
    title: 'Software Engineer',
    startDate: '2022-01-01',
    endDate: null,
    userId: 'u1',
    createdAt: '2022-01-01',
    updatedAt: '2022-01-01',
    bullets: [
      { id: 'b1', text: 'Bullet 1', strength: 5, isAiOptimized: true, userId: 'u1', tags: [], createdAt: '2022-01-01', updatedAt: '2022-01-01' },
      { id: 'b2', text: 'Bullet 2', strength: 4, isAiOptimized: false, userId: 'u1', tags: [], createdAt: '2022-01-01', updatedAt: '2022-01-01' },
    ],
  },
];

describe('WorkHistorySelector - No AI Mode', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without errors when AI is disabled', () => {
    const onSelectionChange = vi.fn();

    render(
      <WorkHistorySelector
        selectedBulletIds={[]}
        onSelectionChange={onSelectionChange}
        sectionVisible
        workHistory={workHistory}
      />,
    );

    // Should render the component without errors
    expect(screen.getByText('Acme Corp')).toBeInTheDocument();
    expect(screen.getByText('Beta Inc')).toBeInTheDocument();
  });

  it('shows core Work History section when AI is disabled', () => {
    const onSelectionChange = vi.fn();

    render(
      <WorkHistorySelector
        selectedBulletIds={[]}
        onSelectionChange={onSelectionChange}
        sectionVisible
        workHistory={workHistory}
      />,
    );

    // Should show Work History heading
    expect(screen.getByText('Work History')).toBeInTheDocument();
    // Should show bullet count
    expect(screen.getByText(/2 job\(s\)/)).toBeInTheDocument();
  });

  it('hides AI rewrite button when AI is disabled', async () => {
    const onSelectionChange = vi.fn();
    const onAiRewrite = vi.fn();

    render(
      <WorkHistorySelector
        selectedBulletIds={['b1', 'b2']}
        onSelectionChange={onSelectionChange}
        sectionVisible
        workHistory={workHistory}
        onAiRewrite={onAiRewrite}
      />,
    );

    // Should render jobs
    await screen.findByText('Acme Corp');

    // AI rewrite button should NOT be present
    expect(screen.queryByRole('button', { name: /AI Rewrite/i })).not.toBeInTheDocument();
  });

  it('hides Draft chip when AI is disabled', async () => {
    const onSelectionChange = vi.fn();
    const bulletOverrides = { b1: { bulletId: 'b1', originalText: 'Bullet 1', rewrittenText: 'Rewritten 1', rationale: 'test', source: 'ai-rewrite' as const, timestamp: Date.now() } };

    render(
      <WorkHistorySelector
        selectedBulletIds={['b1']}
        onSelectionChange={onSelectionChange}
        sectionVisible
        workHistory={workHistoryWithAiOptimized}
        bulletOverrides={bulletOverrides}
      />,
    );

    await screen.findByText('Acme Corp');

    // Draft chip should NOT appear
    expect(screen.queryByText('Draft')).not.toBeInTheDocument();
  });

  it('hides Saved globally chip when AI is disabled', async () => {
    const onSelectionChange = vi.fn();

    render(
      <WorkHistorySelector
        selectedBulletIds={['b1']}
        onSelectionChange={onSelectionChange}
        sectionVisible
        workHistory={workHistoryWithAiOptimized}
      />,
    );

    await screen.findByText('Acme Corp');

    // Saved globally chip should NOT appear
    expect(screen.queryByText('Saved globally')).not.toBeInTheDocument();
  });

  it('allows selecting bullets when AI is disabled', async () => {
    const onSelectionChange = vi.fn();

    render(
      <WorkHistorySelector
        selectedBulletIds={[]}
        onSelectionChange={onSelectionChange}
        sectionVisible
        workHistory={workHistory}
      />,
    );

    await screen.findByText('Acme Corp');

    // Get all checkboxes (job-level and bullet-level)
    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes.length).toBeGreaterThan(0);

    // Should be able to check the first checkbox (job-level)
    const firstCheckbox = checkboxes[0];
    firstCheckbox.click();

    expect(onSelectionChange).toHaveBeenCalled();
  });

  it('shows Add Work History link when no work history', () => {
    const onSelectionChange = vi.fn();

    render(
      <WorkHistorySelector
        selectedBulletIds={[]}
        onSelectionChange={onSelectionChange}
        sectionVisible
        workHistory={[]}
      />,
    );

    // Should show empty state with Add Work History button
    expect(screen.getByText('No work history entries yet.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Add Work History' })).toBeInTheDocument();
  });
});