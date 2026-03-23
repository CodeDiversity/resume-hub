import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import TemplateFormDialog from '@/features/coverLetters/components/TemplateFormDialog';
import type { CoverLetterTemplate } from '@/features/coverLetters/types/coverLetter';

const {
  mockCreateTemplate,
  mockUpdateTemplate,
  mockDispatch,
  mockShowSnackbar,
} = vi.hoisted(() => ({
  mockCreateTemplate: vi.fn(),
  mockUpdateTemplate: vi.fn(),
  mockDispatch: vi.fn(),
  mockShowSnackbar: vi.fn((payload) => ({ type: 'ui/showSnackbar', payload })),
}));

vi.mock('@/features/coverLetters/coverLetterTemplatesApi', () => ({
  useCreateCoverLetterTemplateMutation: () => [mockCreateTemplate, { isLoading: false }],
  useUpdateCoverLetterTemplateMutation: () => [mockUpdateTemplate, { isLoading: false }],
}));

vi.mock('@/app/hooks', () => ({
  useAppDispatch: () => mockDispatch,
}));

vi.mock('@/features/ui/uiSlice', () => ({
  showSnackbar: mockShowSnackbar,
}));

const createTemplate = (overrides: Partial<CoverLetterTemplate> = {}): CoverLetterTemplate => ({
  id: 'template-1',
  name: 'Technical Outreach',
  userId: 'user-1',
  category: 'Technical',
  content: {
    salutation: 'Dear {{hiringManager}},',
    opening: 'I am excited about the {{jobTitle}} role at {{company}}.',
    body: ['I build resilient frontend systems.', 'I enjoy collaborative delivery.'],
    closing: 'Thank you for your consideration.',
    signature: 'Best regards,',
  },
  createdAt: '2024-01-01',
  updatedAt: '2024-01-02',
  ...overrides,
});

async function selectCategory(user: ReturnType<typeof userEvent.setup>, category: string) {
  fireEvent.mouseDown(screen.getByRole('combobox'));
  await user.click(await screen.findByRole('option', { name: category }));
}

async function fillRequiredFields(user: ReturnType<typeof userEvent.setup>) {
  fireEvent.change(screen.getByLabelText('Template Name'), { target: { value: 'New Template' } });
  await selectCategory(user, 'Technical');
  fireEvent.change(screen.getByLabelText('Salutation'), { target: { value: 'Dear Hiring Manager,' } });
  fireEvent.change(screen.getByLabelText('Opening'), { target: { value: 'I am writing to express my interest.' } });
  fireEvent.change(screen.getByLabelText('Body Section 1'), { target: { value: 'Here is why I am a strong fit.' } });
  fireEvent.change(screen.getByLabelText('Closing'), { target: { value: 'Thank you for your time.' } });
  fireEvent.change(screen.getByLabelText('Signature'), { target: { value: 'Best regards,' } });
}

describe('TemplateFormDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCreateTemplate.mockReturnValue({
      unwrap: vi.fn().mockResolvedValue({ id: 'created-template' }),
    });
    mockUpdateTemplate.mockReturnValue({
      unwrap: vi.fn().mockResolvedValue({ id: 'updated-template' }),
    });
  });

  it('submits a new template with the shared content fields', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(<TemplateFormDialog open onClose={onClose} />);

    await fillRequiredFields(user);
    await user.click(screen.getByRole('button', { name: 'Create' }));

    await waitFor(() => {
      expect(mockCreateTemplate).toHaveBeenCalledWith({
        name: 'New Template',
        category: 'Technical',
        content: {
          salutation: 'Dear Hiring Manager,',
          opening: 'I am writing to express my interest.',
          body: ['Here is why I am a strong fit.'],
          closing: 'Thank you for your time.',
          signature: 'Best regards,',
        },
      });
    });

    expect(mockUpdateTemplate).not.toHaveBeenCalled();
    expect(mockShowSnackbar).toHaveBeenCalledWith({ message: 'Template created', severity: 'success' });
    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'ui/showSnackbar',
      payload: { message: 'Template created', severity: 'success' },
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  }, 10000);

  it('preserves body section add/remove behavior through the extracted fields component', async () => {
    const user = userEvent.setup();

    render(<TemplateFormDialog open onClose={vi.fn()} />);

    expect(screen.getByLabelText('Body Section 1')).toBeInTheDocument();
    expect(screen.queryByLabelText('Body Section 2')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Body Section' }));
    expect(screen.getByLabelText('Body Section 2')).toBeInTheDocument();

    const removeButton = screen.getByRole('button', { name: 'Remove body section 2' });
    await user.click(removeButton);

    expect(screen.queryByLabelText('Body Section 2')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Body Section 1')).toBeInTheDocument();
  }, 10000);

  it('pre-fills and updates an existing template in edit mode', async () => {
    const user = userEvent.setup();
    const editingTemplate = createTemplate();

    render(<TemplateFormDialog open onClose={vi.fn()} editingTemplate={editingTemplate} />);

    expect(screen.getByDisplayValue('Technical Outreach')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Dear {{hiringManager}},')).toBeInTheDocument();
    expect(screen.getByDisplayValue('I build resilient frontend systems.')).toBeInTheDocument();
    expect(screen.getByDisplayValue('I enjoy collaborative delivery.')).toBeInTheDocument();

    expect(screen.getByRole('combobox')).toHaveTextContent('Technical');

    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(mockUpdateTemplate).toHaveBeenCalledWith({
        id: 'template-1',
        data: {
          name: 'Technical Outreach',
          category: 'Technical',
          content: editingTemplate.content,
        },
      });
    });

    expect(mockCreateTemplate).not.toHaveBeenCalled();
    expect(mockShowSnackbar).toHaveBeenCalledWith({ message: 'Template updated', severity: 'success' });
  });

  it('uses create semantics in clone mode while pre-filling the existing template', async () => {
    const user = userEvent.setup();
    const editingTemplate = createTemplate({ name: 'Clone Source' });

    render(<TemplateFormDialog open onClose={vi.fn()} editingTemplate={editingTemplate} isCloning />);

    expect(screen.getByText('Create Template')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Clone Source')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Create' }));

    await waitFor(() => {
      expect(mockCreateTemplate).toHaveBeenCalledWith({
        name: 'Clone Source',
        category: 'Technical',
        content: editingTemplate.content,
      });
    });

    expect(mockUpdateTemplate).not.toHaveBeenCalled();
    expect(mockShowSnackbar).toHaveBeenCalledWith({ message: 'Template created', severity: 'success' });
  });
});
