import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ResumeBuilder from '../ResumeBuilder';
import type { Resume } from '../../../../services/resumes';
import type { Job } from '../../../../services/jobs';
import type { Bullet } from '../../../../services/bullets';

// Mock the hooks before importing the component
vi.mock('../../../../features/bullets/bulletsApi', () => ({
  useGetBulletsQuery: vi.fn(() => ({
    data: [mockBullet],
    isLoading: false,
    error: null,
  })),
}));

vi.mock('../../../../features/jobs/jobsApi', () => ({
  useGetJobsQuery: vi.fn(() => ({
    data: [mockJob],
    isLoading: false,
    error: null,
  })),
}));

vi.mock('../../../../features/resumes/resumesApi', () => ({
  useCreateResumeMutation: vi.fn(() => [
    vi.fn().mockResolvedValue(mockResume),
    { isLoading: false, error: null },
  ]),
  useUpdateResumeMutation: vi.fn(() => [
    vi.fn().mockResolvedValue(mockResume),
    { isLoading: false, error: null },
  ]),
}));

vi.mock('@react-pdf/renderer', () => ({
  pdf: vi.fn(() => ({
    toBlob: vi.fn().mockResolvedValue(new Blob(['test'], { type: 'application/pdf' })),
  })),
  Font: {
    register: vi.fn(),
  },
  Document: vi.fn(),
  Page: vi.fn(),
  Text: vi.fn(),
  View: vi.fn(),
  StyleSheet: {
    create: vi.fn(),
  },
}));

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

const mockJob: Job = {
  id: 'job-123',
  company: 'Tech Corp',
  title: 'Software Engineer',
  location: 'San Francisco',
  remoteStatus: 'REMOTE',
  jobDescription: 'Looking for React developer',
  jobUrl: 'https://example.com/job',
  dateFound: '2024-01-15',
  userId: 'user-123',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

const mockBullet: Bullet = {
  id: 'bullet-1',
  content: 'Developed a React application',
  category: 'Experience',
  userId: 'user-123',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

const mockResume: Resume = {
  id: 'resume-123',
  name: 'My Resume',
  jobId: 'job-123',
  job: mockJob,
  selectedBullets: ['bullet-1'],
  sections: [
    { title: 'Experience', bulletIds: ['bullet-1'] },
    { title: 'Skills', bulletIds: [] },
  ],
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

describe('ResumeBuilder', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render resume builder components', () => {
    const wrapper = createWrapper();
    render(<ResumeBuilder />, { wrapper });

    expect(screen.getByText('Resume Details')).toBeInTheDocument();
    expect(screen.getByText('Sections')).toBeInTheDocument();
  });

  it('should render resume name input', () => {
    const wrapper = createWrapper();
    render(<ResumeBuilder />, { wrapper });

    expect(screen.getByLabelText(/Resume Name/i)).toBeInTheDocument();
  });

  it('should render job selector', () => {
    const wrapper = createWrapper();
    render(<ResumeBuilder />, { wrapper });

    expect(screen.getByLabelText(/Target Job/i)).toBeInTheDocument();
  });

  it('should render default sections', () => {
    const wrapper = createWrapper();
    render(<ResumeBuilder />, { wrapper });

    expect(screen.getByText('Experience')).toBeInTheDocument();
    expect(screen.getByText('Projects')).toBeInTheDocument();
    expect(screen.getByText('Skills')).toBeInTheDocument();
  });

  it('should render preview and save buttons', () => {
    const wrapper = createWrapper();
    render(<ResumeBuilder />, { wrapper });

    expect(screen.getByText('Preview')).toBeInTheDocument();
    expect(screen.getByText('Export PDF')).toBeInTheDocument();
    expect(screen.getByText('Save Resume')).toBeInTheDocument();
  });

  it('should display saved resume data when provided', () => {
    const wrapper = createWrapper();
    render(<ResumeBuilder resume={mockResume} />, { wrapper });

    expect(screen.getByDisplayValue('My Resume')).toBeInTheDocument();
  });

  it('should show job info alert when job is selected', () => {
    const wrapper = createWrapper();
    render(<ResumeBuilder initialJobId="job-123" />, { wrapper });

    expect(screen.getByText(/Building resume for:/i)).toBeInTheDocument();
  });

  it('should disable preview when no bullets selected', () => {
    const wrapper = createWrapper();
    render(<ResumeBuilder />, { wrapper });

    const previewButton = screen.getByText('Preview');
    expect(previewButton).toBeDisabled();
  });

  it('should disable export PDF when no bullets or no name', () => {
    const wrapper = createWrapper();
    render(<ResumeBuilder />, { wrapper });

    const exportButton = screen.getByText('Export PDF');
    expect(exportButton).toBeDisabled();
  });

  it('should disable save when name is empty', () => {
    const wrapper = createWrapper();
    render(<ResumeBuilder />, { wrapper });

    const saveButton = screen.getByText('Save Resume');
    expect(saveButton).toBeDisabled();
  });
});
