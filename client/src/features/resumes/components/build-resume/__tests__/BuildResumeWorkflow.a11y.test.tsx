import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import React from "react";

import BuildResumeWorkflow from "@/features/resumes/components/build-resume/BuildResumeWorkflow";
import builderReducer from "@/features/resumes/redux/builderSlice";
import uiReducer from "@/features/ui/uiSlice";

const createResumeUnwrapMock = vi.fn();
const updateResumeUnwrapMock = vi.fn();
const createResumeMutationMock = vi.fn(() => ({
  unwrap: createResumeUnwrapMock,
}));
const updateResumeMutationMock = vi.fn(() => ({
  unwrap: updateResumeUnwrapMock,
}));

const createTestStore = () =>
  configureStore({
    reducer: {
      builder: builderReducer,
      ui: uiReducer,
    },
  });

vi.mock("@/services/workHistory", () => ({
  getWorkHistoryList: vi.fn().mockResolvedValue([
    {
      id: "job-1",
      company: "Acme Corp",
      title: "Senior Engineer",
      startDate: "2022-01-01",
      endDate: null,
      userId: "u1",
      createdAt: "2022-01-01",
      updatedAt: "2022-01-01",
      bullets: [
        { id: "wh-bullet-1", text: "Led migration", strength: 5 },
        { id: "wh-bullet-2", text: "Improved latency", strength: 4 },
      ],
    },
  ]),
}));

vi.mock("@/services/projects", () => ({
  getProjects: vi.fn().mockResolvedValue([]),
}));

vi.mock("@/services/skills", () => ({
  getSkills: vi.fn().mockResolvedValue([]),
  SkillCategory: {
    TECHNICAL: 'TECHNICAL',
    SOFT: 'SOFT',
    LANGUAGE: 'LANGUAGE',
    TOOL: 'TOOL'
  },
  Proficiency: {
    BEGINNER: 'BEGINNER',
    INTERMEDIATE: 'INTERMEDIATE',
    ADVANCED: 'ADVANCED',
    EXPERT: 'EXPERT'
  },
}));

vi.mock("@/services/education", () => ({
  getEducation: vi.fn().mockResolvedValue([]),
}));

vi.mock("@/services/training", () => ({
  getTraining: vi.fn().mockResolvedValue([]),
}));

vi.mock("@/features/jobs/jobsApi", () => ({
  useGetJobsQuery: vi.fn(() => ({ data: [], isLoading: false })),
}));

vi.mock("@/features/bullets/bulletsApi", () => ({
  useGetBulletsQuery: vi.fn(() => ({ data: [], isLoading: false })),
  useCreateBulletMutation: vi.fn(() => [vi.fn()]),
  useUpdateBulletMutation: vi.fn(() => [vi.fn()]),
  useLinkBulletToWorkHistoryMutation: vi.fn(() => [vi.fn()]),
}));

vi.mock("@/features/resumes/resumesApi", () => ({
  useCreateResumeMutation: vi.fn(() => [createResumeMutationMock, { isLoading: false }]),
  useUpdateResumeMutation: vi.fn(() => [updateResumeMutationMock, { isLoading: false }]),
}));

vi.mock("@/features/skills/skillsApi", () => ({
  useCreateSkillMutation: vi.fn(() => [vi.fn()]),
}));

vi.mock("@/features/resumes/components/WorkHistorySelector", () => ({
  default: ({ selectedBulletIds }: { selectedBulletIds: string[] }) => (
    <div>
      <p>WorkHistorySelectorCount:{selectedBulletIds.length}</p>
    </div>
  ),
}));

vi.mock(
  "@/features/resumes/components/build-resume/steps/SelectSkillsStep",
  () => ({
    SelectSkillsStep: () => <div>SelectSkillsStep</div>,
  }),
);

vi.mock(
  "@/features/resumes/components/build-resume/steps/SelectProjectsStep",
  () => ({
    SelectProjectsStep: () => <div>SelectProjectsStep</div>,
  }),
);

vi.mock("@/features/resumes/components/build-resume/steps/CoverLetterStep", () => ({
  default: ({
    coverLetter,
    onDraftChange,
  }: {
    coverLetter: { enabled: boolean };
    onDraftChange: (update: { enabled: boolean }) => void;
  }) => (
    <div>
      <h2>Cover Letter</h2>
      <label>
        <input
          aria-label="Include a cover letter in this flow"
          checked={coverLetter.enabled}
          onChange={(event) => onDraftChange({ enabled: event.target.checked })}
          type="checkbox"
        />
        Include a cover letter in this flow
      </label>
    </div>
  ),
}));

vi.mock("@/features/resumes/components/ResumePreview", () => ({
  default: () => <div>ResumePreview</div>,
}));

vi.mock("@/features/resumes/components/build-resume/ResumePdfPreviewPane", () => ({
  default: () => <div>ResumePdfPreviewPane</div>,
}));

vi.mock("@/features/resumes/components/build-resume/TailoringPanel", () => ({
  TailoringPanel: () => <div>TailoringPanel</div>,
}));

vi.mock("@/features/bullets/components/BulletForm", () => ({
  default: ({ open, onClose }: { open: boolean; onClose: () => void }) =>
    open ? (
      <div role="dialog" aria-label="Add New Bullet Dialog">
        <button onClick={onClose}>Close</button>
      </div>
    ) : null,
}));

vi.mock("@/features/skills/SkillEditModal", () => ({
  default: () => <div>SkillEditModal</div>,
}));

const createWrapper = (store = createTestStore()) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </Provider>
  );
};

describe("BuildResumeWorkflow accessibility", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createResumeUnwrapMock.mockResolvedValue({
      id: "resume-1",
      name: "Draft Resume",
      jobId: undefined,
      sections: [],
      createdAt: "2024-01-01T00:00:00.000Z",
      updatedAt: "2024-01-01T00:00:00.000Z",
    });
    updateResumeUnwrapMock.mockResolvedValue({
      id: "resume-1",
      name: "Draft Resume",
      jobId: undefined,
      sections: [],
      createdAt: "2024-01-01T00:00:00.000Z",
      updatedAt: "2024-01-01T00:00:00.000Z",
    });
  });

  it("has no axe violations for the baseline Personal Info shell", async () => {
    const { container } = render(<BuildResumeWorkflow />, {
      wrapper: createWrapper(),
    });

    // We expect 1 job from the mock work history once it loads
    expect(await screen.findByText(/1 jobs/i)).toBeInTheDocument();

    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  }, 10000);

  it("has no axe violations when the active state moves to Experience", async () => {
    const { container } = render(<BuildResumeWorkflow />, {
      wrapper: createWrapper(),
    });

    await screen.findByText(/1 jobs/i);
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(
      screen.getByRole("heading", { name: "Work Experience" }),
    ).toBeInTheDocument();

    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  }, 10000);

  it("has no axe violations when the cover letter checkbox step is active", async () => {
    const { container } = render(<BuildResumeWorkflow />, {
      wrapper: createWrapper(),
    });

    await screen.findByText(/1 jobs/i);
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(
      screen.getByRole("checkbox", { name: /Include a cover letter in this flow/i }),
    ).toBeInTheDocument();

    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  }, 10000);

  it("has no axe violations with in-flow create modal open and footer controls locked", async () => {
    const user = userEvent.setup();
    const { container } = render(<BuildResumeWorkflow />, {
      wrapper: createWrapper(),
    });

    await screen.findByText(/1 jobs/i);
    await user.click(screen.getByRole("button", { name: "Add New Bullet" }));

    const backButton = container.querySelector<HTMLButtonElement>(
      ".workflow-footer-back",
    );
    const nextButton = container.querySelector<HTMLButtonElement>(
      ".workflow-footer-next",
    );
    expect(backButton).not.toBeNull();
    expect(nextButton).not.toBeNull();
    expect(backButton).toBeDisabled();
    expect(nextButton).toBeDisabled();

    expect(
      screen.getByText("Back is unavailable while bullet creation is open."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Next is unavailable while bullet creation is open."),
    ).toBeInTheDocument();

    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });
});
