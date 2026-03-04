import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import BuildResumeWorkflow from "@/features/resumes/components/build-resume/BuildResumeWorkflow";
import { showSnackbar } from "@/features/ui/uiSlice";

const { useGetJobsQueryMock } = vi.hoisted(() => ({
  useGetJobsQueryMock: vi.fn(),
}));

const dispatchMock = vi.fn();
const createBulletUnwrapMock = vi.fn();
const createBulletMutationMock = vi.fn(() => ({
  unwrap: createBulletUnwrapMock,
}));
const linkBulletMutationMock = vi.fn();

vi.mock("../../../../../app/hooks", () => ({
  useAppDispatch: vi.fn(() => dispatchMock),
}));
vi.mock("@/app/hooks", () => ({
  useAppDispatch: vi.fn(() => dispatchMock),
}));

vi.mock("../../../../../services/workHistory", () => ({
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

vi.mock("../../../../jobs/jobsApi", () => ({
  useGetJobsQuery: useGetJobsQueryMock,
}));
vi.mock("@/features/jobs/jobsApi", () => ({
  useGetJobsQuery: useGetJobsQueryMock,
}));

vi.mock("../../../../bullets/bulletsApi", () => ({
  useGetBulletsQuery: vi.fn(() => ({ data: [], isLoading: false })),
  useCreateBulletMutation: vi.fn(() => [createBulletMutationMock]),
  useLinkBulletToWorkHistoryMutation: vi.fn(() => [linkBulletMutationMock]),
}));
vi.mock("@/features/bullets/bulletsApi", () => ({
  useGetBulletsQuery: vi.fn(() => ({ data: [], isLoading: false })),
  useCreateBulletMutation: vi.fn(() => [createBulletMutationMock]),
  useLinkBulletToWorkHistoryMutation: vi.fn(() => [linkBulletMutationMock]),
}));

vi.mock("../../../../resumes/resumesApi", () => ({
  useCreateResumeMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
  useUpdateResumeMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
}));
vi.mock("@/features/resumes/resumesApi", () => ({
  useCreateResumeMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
  useUpdateResumeMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
}));
vi.mock("@/features/skills/skillsApi", () => ({
  useCreateSkillMutation: vi.fn(() => [vi.fn()]),
}));

vi.mock("../../WorkHistorySelector", () => ({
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
      <button type="button" onClick={() => onSelectionChange(["wh-bullet-1"])}>
        Set Work History Bullets
      </button>
    </div>
  ),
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
      <button type="button" onClick={() => onSelectionChange(["wh-bullet-1"])}>
        Set Work History Bullets
      </button>
    </div>
  ),
}));

vi.mock("../../../../bullets/components/BulletForm", () => ({
  default: ({
    open,
    onClose,
    onDirtyChange,
    onSubmit,
  }: {
    open: boolean;
    onClose: () => void;
    onDirtyChange?: (isDirty: boolean) => void;
    onSubmit: (data: unknown, workHistoryIds: string[]) => Promise<void>;
  }) =>
    open ? (
      <div role="dialog" aria-label="Add New Bullet Dialog">
        <p>Add New Bullet Dialog</p>
        <button type="button" onClick={() => onDirtyChange?.(true)}>
          Mark Bullet Form Dirty
        </button>
        <button type="button" onClick={() => onDirtyChange?.(false)}>
          Mark Bullet Form Clean
        </button>
        <button type="button" onClick={onClose}>
          Request Close Bullet Dialog
        </button>
        <button
          type="button"
          onClick={() => {
            void onSubmit(
              { text: "Created in flow", strength: 4, tags: ["impact"] },
              ["job-1"],
            ).catch(() => undefined);
          }}
        >
          Submit Create With One Link
        </button>
        <button
          type="button"
          onClick={() => {
            void onSubmit(
              { text: "Created in flow", strength: 4, tags: ["impact"] },
              ["job-1", "job-2"],
            ).catch(() => undefined);
          }}
        >
          Submit Create With Two Links
        </button>
        <button
          type="button"
          onClick={() => {
            void onSubmit(
              { text: "Created in flow", strength: 4, tags: ["impact"] },
              [],
            ).catch(() => undefined);
          }}
        >
          Submit Create With No Links
        </button>
      </div>
    ) : null,
}));
vi.mock("@/features/bullets/components/BulletForm", () => ({
  default: ({
    open,
    onClose,
    onDirtyChange,
    onSubmit,
  }: {
    open: boolean;
    onClose: () => void;
    onDirtyChange?: (isDirty: boolean) => void;
    onSubmit: (data: unknown, workHistoryIds: string[]) => Promise<void>;
  }) =>
    open ? (
      <div role="dialog" aria-label="Add New Bullet Dialog">
        <p>Add New Bullet Dialog</p>
        <button type="button" onClick={() => onDirtyChange?.(true)}>
          Mark Bullet Form Dirty
        </button>
        <button type="button" onClick={() => onDirtyChange?.(false)}>
          Mark Bullet Form Clean
        </button>
        <button type="button" onClick={onClose}>
          Request Close Bullet Dialog
        </button>
        <button
          type="button"
          onClick={() => {
            void onSubmit(
              { text: "Created in flow", strength: 4, tags: ["impact"] },
              ["job-1"],
            ).catch(() => undefined);
          }}
        >
          Submit Create With One Link
        </button>
        <button
          type="button"
          onClick={() => {
            void onSubmit(
              { text: "Created in flow", strength: 4, tags: ["impact"] },
              ["job-1", "job-2"],
            ).catch(() => undefined);
          }}
        >
          Submit Create With Two Links
        </button>
        <button
          type="button"
          onClick={() => {
            void onSubmit(
              { text: "Created in flow", strength: 4, tags: ["impact"] },
              [],
            ).catch(() => undefined);
          }}
        >
          Submit Create With No Links
        </button>
      </div>
    ) : null,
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

describe("BuildResumeWorkflow", () => {
  beforeEach(() => {
    window.history.pushState({}, "", "/resumes/build");
    dispatchMock.mockClear();
    createBulletMutationMock.mockClear();
    createBulletUnwrapMock.mockReset();
    linkBulletMutationMock.mockReset();
    useGetJobsQueryMock.mockReset();
    useGetJobsQueryMock.mockReturnValue({
      data: [],
      isLoading: false,
    });
  });

  it("renders canonical stage labels and starts on Select Content", async () => {
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    expect(
      screen.getByRole("heading", { name: "Select Content" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Organize Sections")).toBeInTheDocument();
    expect(screen.getByText("Review & Export")).toBeInTheDocument();
    expect(await screen.findByText("1 jobs")).toBeInTheDocument();
  });

  it("gates jump navigation to completed stages and supports linear next/back", async () => {
    const user = userEvent.setup();
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    expect(
      screen.getByRole("button", { name: /Step 3 Review & Export Upcoming/i }),
    ).toBeDisabled();
    await user.click(
      screen.getByRole("button", { name: /Step 3 Review & Export Upcoming/i }),
    );
    expect(
      screen.getByRole("heading", { name: "Select Content" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(
      screen.getByRole("heading", { name: "Organize Sections" }),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /Step 1 Select Content Completed/i }),
    );
    expect(
      screen.getByRole("heading", { name: "Select Content" }),
    ).toBeInTheDocument();
  });

  it("adds explanatory hints for ambiguous disabled workflow controls", async () => {
    const user = userEvent.setup();
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    const backButton = screen.getByRole("button", { name: "Back" });
    expect(backButton).toBeDisabled();
    expect(backButton).toHaveAttribute("aria-describedby");
    expect(backButton).toHaveAttribute("aria-disabled", "true");
    expect(
      screen.getByText("Back is unavailable on the first step."),
    ).toBeInTheDocument();

    const upcomingStepButton = screen.getByRole("button", {
      name: /Step 3 Review & Export Upcoming/i,
    });
    expect(upcomingStepButton).toBeDisabled();
    expect(upcomingStepButton).toHaveAttribute("aria-describedby");
    expect(upcomingStepButton).toHaveAttribute("aria-disabled", "true");
    expect(
      screen.getByText("Complete previous steps to unlock Organize Sections."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Complete previous steps to unlock Review & Export."),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next" }));
    await user.click(screen.getByRole("button", { name: "Next" }));

    const nextButton = screen.getByRole("button", { name: "Next" });
    expect(nextButton).toBeDisabled();
    expect(nextButton).toHaveAttribute("aria-describedby");
    expect(nextButton).toHaveAttribute("aria-disabled", "true");
    expect(
      screen.getByText("Next is unavailable on the final step."),
    ).toBeInTheDocument();
  });

  it("exposes stable focus-target classes for rail and footer controls", () => {
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    const railButtons = screen.getAllByRole("button", { name: /Step \d/i });
    expect(railButtons.length).toBeGreaterThan(0);
    expect(
      railButtons.every((button) =>
        button.classList.contains("workflow-step-control"),
      ),
    ).toBe(true);

    expect(screen.getByRole("button", { name: "Back" })).toHaveClass(
      "workflow-footer-back",
    );
    expect(screen.getByRole("button", { name: "Next" })).toHaveClass(
      "workflow-footer-next",
    );
  });

  it("uses work history bullet selection for progress counters", async () => {
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    expect(
      await screen.findByText("WorkHistorySelectorCount:2"),
    ).toBeInTheDocument();
    expect(screen.getByText("2 bullets")).toBeInTheDocument();
    expect(screen.getByText("1 jobs")).toBeInTheDocument();
  });

  it("shows Add New Bullet trigger in Select Content without route-change link", () => {
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    expect(
      screen.getByRole("button", { name: "Add New Bullet" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Add New Bullet" }),
    ).not.toBeInTheDocument();
  });

  it("opens in-flow bullet dialog from Select Content trigger", async () => {
    const user = userEvent.setup();
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    await user.click(screen.getByRole("button", { name: "Add New Bullet" }));

    expect(
      screen.getByRole("dialog", { name: "Add New Bullet Dialog" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Add New Bullet Dialog")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Select Content" }),
    ).toBeInTheDocument();
  });

  it("disables workflow footer navigation while create dialog is open", async () => {
    const user = userEvent.setup();
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    await user.click(screen.getByRole("button", { name: "Add New Bullet" }));

    const backButton = screen.getByRole("button", { name: "Back" });
    const nextButton = screen.getByRole("button", { name: "Next" });
    expect(backButton).toBeDisabled();
    expect(backButton).toHaveAttribute("aria-disabled", "true");
    expect(nextButton).toBeDisabled();
    expect(nextButton).toHaveAttribute("aria-disabled", "true");
  });

  it("closes clean create dialog without discard confirmation", async () => {
    const user = userEvent.setup();
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    await user.click(screen.getByRole("button", { name: "Add New Bullet" }));
    await user.click(
      screen.getByRole("button", { name: "Mark Bullet Form Clean" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Request Close Bullet Dialog" }),
    );

    expect(
      screen.queryByRole("dialog", { name: "Discard bullet edits?" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("dialog", { name: "Add New Bullet Dialog" }),
    ).not.toBeInTheDocument();
  });

  it("requires discard confirmation before closing dirty create dialog", async () => {
    const user = userEvent.setup();
    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    await user.click(screen.getByRole("button", { name: "Add New Bullet" }));
    await user.click(
      screen.getByRole("button", { name: "Mark Bullet Form Dirty" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Request Close Bullet Dialog" }),
    );

    expect(
      screen.getByRole("dialog", { name: "Discard bullet edits?" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Keep editing" }));
    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { name: "Discard bullet edits?" }),
      ).not.toBeInTheDocument();
    });
    expect(
      screen.getByRole("dialog", { name: "Add New Bullet Dialog" }),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Request Close Bullet Dialog" }),
    );
    await user.click(screen.getByRole("button", { name: "Discard changes" }));
    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { name: "Discard bullet edits?" }),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole("dialog", { name: "Add New Bullet Dialog" }),
      ).not.toBeInTheDocument();
    });
  });

  it("creates then links selected work history entries and closes dialog on full success", async () => {
    const user = userEvent.setup();
    createBulletUnwrapMock.mockResolvedValue({ id: "created-bullet-id" });
    linkBulletMutationMock.mockResolvedValue({});
    useGetJobsQueryMock.mockReturnValue({
      data: [
        {
          id: "job-1",
          company: "Acme Corp",
          title: "Senior Engineer",
        },
        {
          id: "job-2",
          company: "Globex",
          title: "Staff Engineer",
        },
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
    expect(
      screen.getByRole("heading", { name: "Select Content" }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe("/resumes/build");
    expect(
      screen.getByRole("combobox", { name: "Target Job" }),
    ).toHaveTextContent("Staff Engineer at Globex");
  });

  it("keeps dialog open and shows inline and snackbar feedback when create fails", async () => {
    const user = userEvent.setup();
    createBulletUnwrapMock.mockRejectedValue(new Error("creation failed"));
    useGetJobsQueryMock.mockReturnValue({
      data: [
        {
          id: "job-1",
          company: "Acme Corp",
          title: "Senior Engineer",
        },
        {
          id: "job-2",
          company: "Globex",
          title: "Staff Engineer",
        },
      ],
      isLoading: false,
    });

    render(<BuildResumeWorkflow initialJobId="job-2" />, {
      wrapper: createWrapper(),
    });

    await user.click(screen.getByRole("button", { name: "Add New Bullet" }));
    await user.click(
      screen.getByRole("button", { name: "Submit Create With No Links" }),
    );

    expect(
      await screen.findByText(
        "Could not create bullet. Please review your content and try again.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("dialog", { name: "Add New Bullet Dialog" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Select Content" }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe("/resumes/build");
    expect(
      screen.getByRole("combobox", { name: "Target Job" }),
    ).toHaveTextContent("Staff Engineer at Globex");
    expect(dispatchMock).toHaveBeenCalledWith(
      showSnackbar({
        message:
          "Could not create bullet. Please review your content and try again.",
        severity: "error",
      }),
    );
  });

  it("keeps created bullet and warns when only some work-history links fail", async () => {
    const user = userEvent.setup();
    createBulletUnwrapMock.mockResolvedValue({ id: "created-bullet-id" });
    linkBulletMutationMock
      .mockResolvedValueOnce({})
      .mockRejectedValueOnce(new Error("link failed"));
    useGetJobsQueryMock.mockReturnValue({
      data: [
        {
          id: "job-1",
          company: "Acme Corp",
          title: "Senior Engineer",
        },
        {
          id: "job-2",
          company: "Globex",
          title: "Staff Engineer",
        },
      ],
      isLoading: false,
    });

    render(<BuildResumeWorkflow initialJobId="job-2" />, {
      wrapper: createWrapper(),
    });

    await user.click(screen.getByRole("button", { name: "Add New Bullet" }));
    await user.click(
      screen.getByRole("button", { name: "Submit Create With Two Links" }),
    );

    expect(
      await screen.findByText(
        "Bullet created, but 1 work history link failed. You can retry linking from Work History.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("dialog", { name: "Add New Bullet Dialog" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Select Content" }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe("/resumes/build");
    expect(
      screen.getByRole("combobox", { name: "Target Job" }),
    ).toHaveTextContent("Staff Engineer at Globex");
    expect(dispatchMock).toHaveBeenCalledWith(
      showSnackbar({
        message:
          "Bullet created with partial links. 1 link failed and can be retried from Work History.",
        severity: "warning",
      }),
    );
  });

  it("auto-selects and focuses newly created bullets using first linked work-history id as primary", async () => {
    const user = userEvent.setup();
    createBulletUnwrapMock.mockResolvedValue({ id: "created-bullet-id" });
    linkBulletMutationMock.mockResolvedValue({});

    render(<BuildResumeWorkflow />, { wrapper: createWrapper() });

    await user.click(screen.getByRole("button", { name: "Add New Bullet" }));
    await user.click(
      screen.getByRole("button", { name: "Submit Create With Two Links" }),
    );

    await waitFor(() => {
      expect(
        screen.getByText("WorkHistorySelectorCount:3"),
      ).toBeInTheDocument();
      expect(
        screen.getByText("WorkHistorySelectorHighlighted:created-bullet-id"),
      ).toBeInTheDocument();
      expect(
        screen.getByText("WorkHistorySelectorExpanded:job-1"),
      ).toBeInTheDocument();
    });

    expect(dispatchMock).toHaveBeenCalledWith(
      showSnackbar({
        message:
          "Bullet created and linked to 2 work history entries. Focused on the first linked job (+1 additional link).",
        severity: "success",
      }),
    );
  });
});
