import type { ReactNode } from 'react';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Application } from '@/services/applications';
import type { CoverLetterContent, CoverLetterTemplate } from '@/features/coverLetters/types/coverLetter';

// Mock pdf function at module scope so we can configure it in tests
const mockPdfFn = vi.hoisted(() => vi.fn());

vi.mock('@react-pdf/renderer', () => ({
  pdf: mockPdfFn,
  Document: ({ children }: { children?: ReactNode }) => <>{children}</>,
  StyleSheet: { create: <T extends object>(styles: T) => styles },
  Font: { register: vi.fn() },
}));

vi.mock('@/services/resumes', () => ({
  getResume: vi.fn(),
}));

vi.mock('@/features/resumes/utils/fontLoader', () => ({
  registerFonts: vi.fn(),
}));

// Store original URL methods for cleanup
const originalCreateObjectURL = URL.createObjectURL;
const originalRevokeObjectURL = URL.revokeObjectURL;
const originalCreateElement = document.createElement.bind(document);

// Store the created link for inspection
let createdLink: HTMLAnchorElement | null = null;

const createApplication = (overrides: Partial<Application> = {}): Application => ({
  id: '1',
  jobId: '1',
  job: { id: '1', company: 'Acme Corp', title: 'Developer' },
  stage: 'APPLIED',
  appliedDate: '2024-01-01',
  userId: 'user-1',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  ...overrides,
});

const template: CoverLetterTemplate = {
  id: 'template-1',
  name: 'Template',
  userId: 'user-1',
  category: 'Technical',
  content: {
    salutation: '',
    opening: '',
    body: [],
    closing: '',
    signature: '',
  },
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

const content: CoverLetterContent = {
  salutation: '',
  opening: '',
  body: [],
  closing: '',
  signature: '',
};

beforeEach(() => {
  vi.clearAllMocks();
  createdLink = null;

  // Spy on document.createElement to capture the created link
  vi.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
    if (tagName === 'a') {
      createdLink = originalCreateElement('a');
      vi.spyOn(createdLink, 'click').mockImplementation(() => undefined);
      vi.spyOn(createdLink, 'remove').mockImplementation(() => undefined);
      return createdLink;
    }
    return originalCreateElement(tagName);
  });

  // Spy on document.body.appendChild to handle the link
  vi.spyOn(document.body, 'appendChild').mockImplementation((node: Node) => {
    return node;
  });

  URL.createObjectURL = vi.fn().mockReturnValue('blob:test-url');
  URL.revokeObjectURL = vi.fn();
  mockPdfFn.mockReset();
});

afterAll(() => {
  URL.createObjectURL = originalCreateObjectURL;
  URL.revokeObjectURL = originalRevokeObjectURL;
});

import { getResume } from '@/services/resumes';
import { downloadCoverLetterPDF } from '@/features/coverLetters/utils/downloadCoverLetterPDF';

describe('downloadCoverLetterPDF', () => {
  it('generates correct filename format for company name', async () => {
    const mockBlob = new Blob(['pdf content']);
    const mockPdfInstance = { toBlob: vi.fn().mockResolvedValue(mockBlob) };
    mockPdfFn.mockReturnValue(mockPdfInstance);

    vi.mocked(getResume).mockResolvedValue({
      themeColor: '#2563eb',
      fontFamily: 'Roboto',
      headerDisplayName: 'John Doe',
    });

    await downloadCoverLetterPDF(
      createApplication({
        resumeId: 'r1',
      }),
      template,
      content,
    );

    expect(createdLink?.download).toMatch(/^cover-letter-acme-corp\.pdf$/);
  });

  it('falls back to defaults when resumeId is missing', async () => {
    const mockBlob = new Blob(['pdf content']);
    const mockPdfInstance = { toBlob: vi.fn().mockResolvedValue(mockBlob) };
    mockPdfFn.mockReturnValue(mockPdfInstance);

    await downloadCoverLetterPDF(
      createApplication(),
      template,
      content,
    );

    // getResume should not have been called since there's no resumeId
    expect(getResume).not.toHaveBeenCalled();
    // But the download should still proceed with defaults
    expect(createdLink?.click).toHaveBeenCalled();
  });

  it('handles special characters in company name', async () => {
    const mockBlob = new Blob(['pdf content']);
    const mockPdfInstance = { toBlob: vi.fn().mockResolvedValue(mockBlob) };
    mockPdfFn.mockReturnValue(mockPdfInstance);

    vi.mocked(getResume).mockResolvedValue({
      themeColor: '#2563eb',
      fontFamily: 'Roboto',
      headerDisplayName: 'John Doe',
    });

    await downloadCoverLetterPDF(
      createApplication({
        job: { id: '1', company: 'Test & Co. (USA)', title: 'Developer' },
        resumeId: 'r1',
      }),
      template,
      content,
    );

    expect(createdLink?.download).toMatch(/^cover-letter-test-co-usa\.pdf$/);
  });
});
