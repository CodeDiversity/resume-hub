import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock pdf function at module scope so we can configure it in tests
const mockPdfFn = vi.hoisted(() => vi.fn());

vi.mock('@react-pdf/renderer', () => ({
  pdf: mockPdfFn,
  Document: ({ children }: any) => <>{children}</>,
  StyleSheet: { create: (styles: any) => styles },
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

// Store the created link for inspection
let createdLink: any = null;
const originalAppendChild = document.body.appendChild.bind(document.body);
const originalRemove = document.body.removeChild?.bind(document.body);

beforeEach(() => {
  vi.clearAllMocks();
  createdLink = null;

  // Spy on document.createElement to capture the created link
  vi.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
    if (tagName === 'a') {
      createdLink = {
        href: '',
        download: '',
        click: vi.fn(),
        remove: vi.fn(),
      };
      return createdLink;
    }
    return document.createElement(tagName);
  });

  // Spy on document.body.appendChild to handle the link
  vi.spyOn(document.body, 'appendChild').mockImplementation((node: any) => {
    // Just return the node - the important thing is it doesn't throw
    return node;
  });

  // Spy on document.body.removeChild
  if (vi.spyOn) {
    vi.spyOn(document.body, 'removeChild').mockImplementation((node: any) => node);
  }

  URL.createObjectURL = vi.fn().mockReturnValue('blob:test-url');
  URL.revokeObjectURL = vi.fn();
  mockPdfFn.mockReset();
});

afterAll(() => {
  URL.createObjectURL = originalCreateObjectURL;
  URL.revokeObjectURL = originalRevokeObjectURL;
});

import { downloadCoverLetterPDF } from '../downloadCoverLetterPDF';
import { getResume } from '@/services/resumes';

describe('downloadCoverLetterPDF', () => {
  it('generates correct filename format for company name', async () => {
    const mockBlob = new Blob(['pdf content']);
    const mockPdfInstance = { toBlob: vi.fn().mockResolvedValue(mockBlob) };
    mockPdfFn.mockReturnValue(mockPdfInstance);

    (getResume as any).mockResolvedValue({
      themeColor: '#2563eb',
      fontFamily: 'Roboto',
      headerDisplayName: 'John Doe',
    });

    await downloadCoverLetterPDF(
      {
        id: '1',
        jobId: '1',
        job: { id: '1', company: 'Acme Corp', title: 'Developer' },
        resumeId: 'r1',
      } as any,
      {} as any,
      { salutation: '', opening: '', body: [], closing: '', signature: '' } as any
    );

    expect(createdLink?.download).toMatch(/^cover-letter-acme-corp\.pdf$/);
  });

  it('falls back to defaults when resumeId is missing', async () => {
    const mockBlob = new Blob(['pdf content']);
    const mockPdfInstance = { toBlob: vi.fn().mockResolvedValue(mockBlob) };
    mockPdfFn.mockReturnValue(mockPdfInstance);

    await downloadCoverLetterPDF(
      {
        id: '1',
        jobId: '1',
        job: { id: '1', company: 'Acme Corp', title: 'Developer' },
      } as any,
      {} as any,
      { salutation: '', opening: '', body: [], closing: '', signature: '' } as any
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

    (getResume as any).mockResolvedValue({
      themeColor: '#2563eb',
      fontFamily: 'Roboto',
      headerDisplayName: 'John Doe',
    });

    await downloadCoverLetterPDF(
      {
        id: '1',
        jobId: '1',
        job: { id: '1', company: 'Test & Co. (USA)', title: 'Developer' },
        resumeId: 'r1',
      } as any,
      {} as any,
      { salutation: '', opening: '', body: [], closing: '', signature: '' } as any
    );

    expect(createdLink?.download).toMatch(/^cover-letter-test-co-usa\.pdf$/);
  });
});
