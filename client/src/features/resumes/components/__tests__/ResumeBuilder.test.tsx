import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

import ResumeBuilder from '@/features/resumes/components/ResumeBuilder';
import type { Resume } from '@/services/resumes';

const buildResumeWorkflowSpy = vi.fn();

vi.mock('../build-resume/BuildResumeWorkflow', () => ({
  default: (props: unknown) => {
    buildResumeWorkflowSpy(props);
    return <div>Build Resume Workflow Mock</div>;
  },
}));

const mockResume: Resume = {
  id: 'resume-123',
  name: 'My Resume',
  jobId: 'job-123',
  selectedBullets: ['bullet-1'],
  sections: [],
  templateId: 'classic',
  themeColor: '#333333',
  fontFamily: 'Roboto',
  isPublic: false,
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

describe('ResumeBuilder', () => {
  it('renders BuildResumeWorkflow as the active builder entrypoint', () => {
    render(<ResumeBuilder />);
    expect(screen.getByText('Build Resume Workflow Mock')).toBeInTheDocument();
  });

  it('passes resume, initialJobId, and onSaved through to workflow', () => {
    const onSaved = vi.fn();
    render(<ResumeBuilder resume={mockResume} initialJobId="job-999" onSaved={onSaved} />);

    expect(buildResumeWorkflowSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        resume: mockResume,
        initialJobId: 'job-999',
        onSaved,
      }),
    );
  });
});
