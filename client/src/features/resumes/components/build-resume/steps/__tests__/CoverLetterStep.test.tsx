import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import CoverLetterStep from "@/features/resumes/components/build-resume/steps/CoverLetterStep";
import { createEmptyCoverLetterDraft } from "@/features/resumes/components/build-resume/types";
import type { Job } from "@/services/jobs";

const {
  mockGetTemplatesQuery,
  mockCreateTemplate,
  mockDispatch,
  mockShowSnackbar,
} = vi.hoisted(() => ({
  mockGetTemplatesQuery: vi.fn(),
  mockCreateTemplate: vi.fn(),
  mockDispatch: vi.fn(),
  mockShowSnackbar: vi.fn((payload) => ({ type: "ui/showSnackbar", payload })),
}));

vi.mock("@/features/coverLetters/coverLetterTemplatesApi", () => ({
  useGetCoverLetterTemplatesQuery: () => mockGetTemplatesQuery(),
  useCreateCoverLetterTemplateMutation: () => [mockCreateTemplate, { isLoading: false }],
}));

vi.mock("@/app/hooks", () => ({
  useAppDispatch: () => mockDispatch,
}));

vi.mock("@/features/ui/uiSlice", () => ({
  showSnackbar: mockShowSnackbar,
}));

const defaultTemplates = [
  {
    id: "template-1",
    name: "Technical Starter",
    userId: "user-1",
    category: "Technical",
    content: {
      salutation: "Dear {{hiringManager}},",
      opening: "I am excited to apply for the {{jobTitle}} role at {{company}}.",
      body: ["I build reliable systems."],
      closing: "Thank you for your consideration.",
      signature: "Best regards,",
    },
    createdAt: "2024-01-01",
    updatedAt: "2024-01-02",
  },
];

const selectedJob: Job = {
  id: "job-1",
  company: "Acme Corp",
  title: "Staff Engineer",
  jobDescription: "Looking for React, mentoring, and platform experience.",
  keywords: [
    {
      text: "React",
      category: "technical",
      startIndex: 0,
      length: 5,
      canonicalId: "react",
    },
    {
      text: "Mentoring",
      category: "leadership",
      startIndex: 6,
      length: 9,
      canonicalId: "mentoring",
    },
  ],
  userId: "user-1",
  createdAt: "2024-01-01",
  updatedAt: "2024-01-02",
};

describe("CoverLetterStep", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetTemplatesQuery.mockReturnValue({
      data: defaultTemplates,
      isLoading: false,
    });
    mockCreateTemplate.mockReturnValue({
      unwrap: vi.fn().mockResolvedValue({
        ...defaultTemplates[0],
        id: "saved-template-1",
        name: "Technical Starter - Acme Corp",
      }),
    });
  });

  it("shows the checkbox-driven skip state and notifies when toggled on", async () => {
    const user = userEvent.setup();
    const onDraftChange = vi.fn();

    render(
      <CoverLetterStep
        coverLetter={createEmptyCoverLetterDraft()}
        onDraftChange={onDraftChange}
      />,
    );

    expect(
      screen.getByText(/Leave the checkbox unchecked to skip cover-letter authoring/i),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("checkbox", { name: /Include a cover letter in this flow/i }),
    );

    expect(onDraftChange).toHaveBeenCalledWith({
      enabled: true,
      dirty: false,
    });
    expect(screen.queryByRole('button', { name: /auto-pilot/i })).not.toBeInTheDocument();
  });

  it("hydrates the working copy from a selected template and surfaces job-linked prompts", async () => {
    const user = userEvent.setup();
    const onDraftChange = vi.fn();

    render(
      <CoverLetterStep
        coverLetter={{
          ...createEmptyCoverLetterDraft(),
          enabled: true,
        }}
        onDraftChange={onDraftChange}
        selectedJob={selectedJob}
      />,
    );

    fireEvent.mouseDown(screen.getByLabelText("Template"));
    await user.click(await screen.findByRole("option", { name: /Technical: Technical Starter/i }));

    expect(screen.getByDisplayValue("Technical Starter - Acme Corp")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Dear {{hiringManager}},")).toBeInTheDocument();
    expect(screen.getByDisplayValue("I build reliable systems.")).toBeInTheDocument();
    expect(
      screen.getByText('Address "React" with one concrete example from your resume.'),
    ).toBeInTheDocument();

    expect(onDraftChange).toHaveBeenCalledWith(
      expect.objectContaining({
        templateId: "template-1",
        category: "Technical",
      }),
    );
  });

  it("saves the current working copy as a new template", async () => {
    const user = userEvent.setup();
    const onDraftChange = vi.fn();

    render(
      <CoverLetterStep
        coverLetter={{
          ...createEmptyCoverLetterDraft(),
          enabled: true,
          templateName: "Technical Builder Draft",
          category: "Technical",
          content: defaultTemplates[0].content,
        }}
        onDraftChange={onDraftChange}
        selectedJob={selectedJob}
      />,
    );

    fireEvent.change(screen.getByLabelText("Template Name"), {
      target: { value: "Technical Starter - Acme Corp" },
    });

    await user.click(screen.getByRole("button", { name: "Save as New Template" }));

    await waitFor(() => {
      expect(mockCreateTemplate).toHaveBeenCalledWith({
        name: "Technical Starter - Acme Corp",
        category: "Technical",
        content: defaultTemplates[0].content,
      });
    });

    expect(onDraftChange).toHaveBeenCalledWith(
      expect.objectContaining({
        templateId: "saved-template-1",
        templateName: "Technical Starter - Acme Corp",
        dirty: false,
      }),
    );
    expect(mockShowSnackbar).toHaveBeenCalledWith({
      message: "Cover letter saved as a new template.",
      severity: "success",
    });
    expect(mockDispatch).toHaveBeenCalledWith({
      type: "ui/showSnackbar",
      payload: {
        message: "Cover letter saved as a new template.",
        severity: "success",
      },
    });
  });
});
