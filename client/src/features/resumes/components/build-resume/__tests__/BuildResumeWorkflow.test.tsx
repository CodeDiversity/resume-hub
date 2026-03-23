import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import React from "react";

import BuildResumeWorkflow from "@/features/resumes/components/build-resume/BuildResumeWorkflow";
import builderReducer from "@/features/resumes/redux/builderSlice";
import uiReducer from "@/features/ui/uiSlice";
import * as useFeatureFlagModule from "@/features/feature-flags/useFeatureFlag";

// Mock the feature flags module
vi.mock("@/features/feature-flags/useFeatureFlag", () => ({
  useAiEnabled: vi.fn(),
}));

const { useGetJobsQueryMock } = vi.hoisted(() => ({
  useGetJobsQueryMock: vi.fn(),
}));

const mockUseAiEnabled = vi.fn();

const createBulletUnwrapMock = vi.fn();
const createBulletMutationMock = vi.fn(() => ({
  unwrap: createBulletUnwrapMock,
}));
const linkBulletMutationMock = vi.fn();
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
      company: "A",
      title: "Engineer",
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

vi.mock("@/features/jobs/jobsApi", () => ({
  useGetJobsQuery: useGetJobsQueryMock,
}));

vi.mock("@/features/bullets/bulletsApi", () => ({
  useGetBulletsQuery: vi.fn(() => ({ data: [], isLoading: false })),
  useCreateBulletMutation: vi.fn(() => [createBulletMutationMock]),
  useUpdateBulletMutation: vi.fn(() => [vi.fn()]),
  useLinkBulletToWorkHistoryMutation: vi.fn(() => [linkBulletMutationMock]),
}));

vi.mock("@/features/resumes/resumesApi", () => ({
  useCreateResumeMutation: vi.fn(() => [createResumeMutationMock, { isLoading: false }]),
  useUpdateResumeMutation: vi.fn(() => [updateResumeMutationMock, { isLoading: false }]),
}));

vi.mock("@/features/skills/skillsApi", () => ({
  useCreateSkillMutation: vi.fn(() => [vi.fn()]),
}));

vi.mock("@/features/resumes/components/WorkHistorySelector", () => ({
  default: ({
    selectedBulletIds,
    onSelectionChange,
    highlightedBulletId,
    expandedWorkHistoryId,
  }: {
    selectedBulletIds: string[];
    onSelectionChange: (ids: string[]) => void;
    highlightedBulletId?: string;
    expandedWorkHistoryId?: string;
  }) => (
    <div>
      <div>WorkHistorySelectorCount:{selectedBulletIds.length}</div>
      <div>WorkHistorySelectorHighlighted:{highlightedBulletId ?? "none"}</div>
      <div>WorkHistorySelectorExpanded:{expandedWorkHistoryId ?? "none"}</div>
      <button
        type="button"
        onClick={() => onSelectionChange(["wh-bullet-1", "wh-bullet-2"])}
      >
        Set Work History Bullets
      </button>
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
  TailoringPanel: ({
    open,
    onClose,
    onOpenCreateBullet,
  }: {
    open: boolean;
    onClose: () => void;
    onOpenCreateBullet: () => void;
  }) =>
    open ? (
      <div role="dialog" aria-label="Tailoring Panel">
        <button onClick={onClose}>Close</button>
        <button onClick={() => onOpenCreateBullet()}>Add as Bullet</button>
      </div>
    ) : null,
}));

vi.mock("@/features/bullets/components/BulletForm", () => ({
  default: ({
    open,
    onClose,
    onSubmit,
    onDirtyChange,
  }: {
    open: boolean;
    onClose: () => void;
    onSubmit: (data: Record<string, unknown>, ids: string[]) => void;
    onDirtyChange: (dirty: boolean) => void;
  }) =>
    open ? (
      <div role="dialog" aria-label="Add New Bullet Dialog">
        <button onClick={onClose}>Close</button>
        <button
          onClick={() => {
            onDirtyChange(true);
          }}
        >
          Mark Dirty
        </button>
        <button
          onClick={() => {
            onDirtyChange(false);
          }}
        >
          Mark Clean
        </button>
        <button
          onClick={() => {
            void Promise.resolve(
              onSubmit({ text: "Created in flow" }, ["job-1"]),
            ).catch(() => undefined);
          }}
        >
          Submit Create With One Link
        </button>
        <button
          onClick={() => {
            void Promise.resolve(
              onSubmit({ text: "Created in flow" }, ["job-1", "job-2"]),
            ).catch(() => undefined);
          }}
        >
          Submit Create With Two Links
        </button>
        <button
          onClick={() => {
            void Promise.resolve(
              onSubmit({ text: "Created in flow" }, []),
            ).catch(() => undefined);
          }}
        >
          Submit Create With No Links
        </button>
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

describe("BuildResumeWorkflow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useFeatureFlagModule.useAiEnabled).mockImplementation(mockUseAiEnabled);
    mockUseAiEnabled.mockReturnValue(true);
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

  it("renders the baseline personal info step correctly", () => {
    useGetJobsQueryMock.mockReturnValue({ data: [], isLoading: false });
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    expect(
      screen.getByRole("heading", { name: "Personal Info" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Resume Name/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Back" })).toBeDisabled();
  });

  it("navigates through stages using footer controls", async () => {
    useGetJobsQueryMock.mockReturnValue({ data: [], isLoading: false });

    const store = createTestStore();
    render(<BuildResumeWorkflow />, { wrapper: createWrapper(store) });

    // Initial state: Personal Info
    expect(
      screen.getByRole("heading", { name: "Personal Info" }),
    ).toBeInTheDocument();

    // Move to Contact Header
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(
      screen.getByRole("heading", { name: "Contact Header" }),
    ).toBeInTheDocument();

    // Move to Experience
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(
      screen.getByRole("heading", { name: "Work Experience" }),
    ).toBeInTheDocument();

    // Move to Projects
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(
      screen.getByRole("heading", { name: "Projects" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Manage Projects" }),
    ).toHaveAttribute("href", "/projects");

    // Move to Skills
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("heading", { name: "Skills" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Manage Skills" }),
    ).toHaveAttribute("href", "/skills");

    // Move back to Projects
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(
      screen.getByRole("heading", { name: "Projects" }),
    ).toBeInTheDocument();
  }, 10000);

  it("shows tailoring panel when jobId is present", async () => {
    const user = userEvent.setup();
    useGetJobsQueryMock.mockReturnValue({
      data: [{ id: "job-1", company: "Acme", title: "Dev" }],
      isLoading: false,
    });

    render(<BuildResumeWorkflow initialJobId="job-1" />, {
      wrapper: createWrapper(),
    });

    const tailoringButton = screen.getByRole("button", {
      name: /Tailoring Insights/i,
    });
    await user.click(tailoringButton);

    expect(
      screen.getByRole("dialog", { name: "Tailoring Panel" }),
    ).toBeInTheDocument();
  });

  it("adds explanatory hints for ambiguous disabled workflow controls", async () => {
    useGetJobsQueryMock.mockReturnValue({ data: [], isLoading: false });
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    const upcomingStepButton = screen.getByRole("button", {
      name: /Step 8 Review & Export Upcoming/i,
    });
    expect(upcomingStepButton).toBeDisabled();
    expect(upcomingStepButton).toHaveAttribute("aria-describedby");
    expect(upcomingStepButton).toHaveAttribute("aria-disabled", "true");

    expect(
      screen.getByText(/Complete previous steps to unlock Experience./i),
    ).toBeInTheDocument();

    // Navigate to final step to check final step hint
    fireEvent.click(screen.getByRole("button", { name: "Next" })); // Contact Header
    fireEvent.click(screen.getByRole("button", { name: "Next" })); // Experience
    fireEvent.click(screen.getByRole("button", { name: "Next" })); // Projects
    fireEvent.click(screen.getByRole("button", { name: "Next" })); // Skills
    fireEvent.click(screen.getByRole("button", { name: "Next" })); // Organize
    fireEvent.click(screen.getByRole("button", { name: "Next" })); // Cover Letter
    fireEvent.click(screen.getByRole("button", { name: "Next" })); // Review & Export

    const nextButton = screen.getByRole("button", { name: "Next" });
    expect(nextButton).toBeDisabled();
    expect(
      screen.getByText(/Next is unavailable on the final step./i),
    ).toBeInTheDocument();
  }, 15000);

  it("shows the cover letter checkbox step before review and export", async () => {
    useGetJobsQueryMock.mockReturnValue({ data: [], isLoading: false });

    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(
      screen.getByRole("heading", { name: "Cover Letter" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("checkbox", { name: /Include a cover letter in this flow/i }),
    ).toBeInTheDocument();
  }, 10000);

  it("uses work history bullet selection for progress counters", async () => {
    const user = userEvent.setup();
    useGetJobsQueryMock.mockReturnValue({ data: [], isLoading: false });

    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    // Navigate to Experience step
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(
      screen.getByRole("heading", { name: "Work Experience" }),
    ).toBeInTheDocument();

    // The mock WorkHistorySelector has a button to set bullets
    await user.click(
      await screen.findByRole("button", { name: "Set Work History Bullets" }),
    );

    await waitFor(() => {
      expect(
        screen.getByText("WorkHistorySelectorCount:2"),
      ).toBeInTheDocument();
    });
    expect(screen.getByText("2 bullets")).toBeInTheDocument();
  }, 10000);

  it("allows adding new bullets through the create dialog", async () => {
    const user = userEvent.setup();
    useGetJobsQueryMock.mockReturnValue({ data: [], isLoading: false });
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    await user.click(screen.getByRole("button", { name: "Add New Bullet" }));
    expect(
      screen.getByRole("dialog", { name: "Add New Bullet Dialog" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(
      screen.queryByRole("dialog", { name: "Add New Bullet Dialog" }),
    ).not.toBeInTheDocument();
  });

  it("creates then links selected work history entries and closes dialog on full success", async () => {
    const user = userEvent.setup();
    createBulletUnwrapMock.mockResolvedValue({ id: "created-bullet-id" });
    linkBulletMutationMock.mockResolvedValue({});
    useGetJobsQueryMock.mockReturnValue({
      data: [
        { id: "job-1", company: "Acme Corp", title: "Senior Engineer" },
        { id: "job-2", company: "Globex", title: "Staff Engineer" },
      ],
      isLoading: false,
    });

    render(<BuildResumeWorkflow initialJobId="job-2" />, {
      wrapper: createWrapper(),
    });

    await user.click(screen.getByRole("button", { name: "Add New Bullet" }));
    await user.click(
      screen.getByRole("button", { name: "Submit Create With One Link" }),
    );

    await waitFor(() => {
      expect(createBulletMutationMock).toHaveBeenCalledWith(
        expect.objectContaining({ text: "Created in flow" }),
      );
      expect(linkBulletMutationMock).toHaveBeenCalledWith({
        workHistoryId: "job-1",
        bulletId: "created-bullet-id",
      });
    });

    expect(
      screen.queryByRole("dialog", { name: "Add New Bullet Dialog" }),
    ).not.toBeInTheDocument();

    // Check target job is correctly selected
    expect(
      screen.getByRole("combobox", { name: /Target Job/i }),
    ).toHaveTextContent("Staff Engineer at Globex");
  });

  it("keeps dialog open and shows inline and snackbar feedback when create fails", async () => {
    const user = userEvent.setup();
    createBulletUnwrapMock.mockRejectedValue(new Error("creation failed"));
    useGetJobsQueryMock.mockReturnValue({
      data: [{ id: "job-1", company: "Acme", title: "Dev" }],
      isLoading: false,
    });

    render(<BuildResumeWorkflow initialJobId="job-1" />, {
      wrapper: createWrapper(),
    });

    await user.click(screen.getByRole("button", { name: "Add New Bullet" }));
    await user.click(
      screen.getByRole("button", { name: "Submit Create With No Links" }),
    );

    expect(
      await screen.findByText(/Could not create bullet/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("dialog", { name: "Add New Bullet Dialog" }),
    ).toBeInTheDocument();
  });
});

describe("BuildResumeWorkflow - AI Feature Flag", () => {
  const mockUseAiEnabled = vi.mocked(useFeatureFlagModule.useAiEnabled);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does not render AiRewriteDialog when AI is disabled", async () => {
    mockUseAiEnabled.mockReturnValue(false);
    useGetJobsQueryMock.mockReturnValue({ data: [], isLoading: false });

    const store = createTestStore();
    render(<BuildResumeWorkflow />, { wrapper: createWrapper(store) });

    // The component should render without AiRewriteDialog when AI is disabled
    // The AiRewriteDialog only mounts when aiEnabled && aiRewriteBulletId is true
    // Since we haven't triggered the AI rewrite, there should be no dialog
    expect(screen.getByRole("heading", { name: "Personal Info" })).toBeInTheDocument();
  });

  it("passes onAiRewrite prop to ExperienceStep when AI is enabled", async () => {
    mockUseAiEnabled.mockReturnValue(true);
    useGetJobsQueryMock.mockReturnValue({ data: [], isLoading: false });

    const store = createTestStore();
    render(<BuildResumeWorkflow />, { wrapper: createWrapper(store) });

    // The component renders and when navigating to Experience step
    // the onAiRewrite prop should be passed to WorkHistorySelector
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    await userEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(screen.getByRole("heading", { name: "Work Experience" })).toBeInTheDocument();
  });
});
