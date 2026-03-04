import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import BuildResumeWorkflow from "@/features/resumes/components/build-resume/BuildResumeWorkflow";

vi.mock("@/app/hooks", () => ({
  useAppDispatch: vi.fn(() => vi.fn()),
}));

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

vi.mock("@/features/jobs/jobsApi", () => ({
  useGetJobsQuery: vi.fn(() => ({ data: [], isLoading: false })),
}));

vi.mock("@/features/bullets/bulletsApi", () => ({
  useGetBulletsQuery: vi.fn(() => ({ data: [], isLoading: false })),
  useCreateBulletMutation: vi.fn(() => [vi.fn()]),
  useLinkBulletToWorkHistoryMutation: vi.fn(() => [vi.fn()]),
}));
vi.mock("@/features/skills/skillsApi", () => ({
  useCreateSkillMutation: vi.fn(() => [vi.fn()]),
}));

vi.mock("../../../../resumes/resumesApi", () => ({
  useCreateResumeMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
  useUpdateResumeMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
}));
vi.mock("@/features/resumes/resumesApi", () => ({
  useCreateResumeMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
  useUpdateResumeMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
}));

vi.mock("../../WorkHistorySelector", () => ({
  default: ({
    selectedBulletIds,
    onSelectionChange,
  }: {
    selectedBulletIds: string[];
    onSelectionChange: (ids: string[]) => void;
  }) => (
    <div>
      <p>WorkHistorySelectorCount:{selectedBulletIds.length}</p>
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
  }: {
    selectedBulletIds: string[];
    onSelectionChange: (ids: string[]) => void;
  }) => (
    <div>
      <p>WorkHistorySelectorCount:{selectedBulletIds.length}</p>
      <button type="button" onClick={() => onSelectionChange(["wh-bullet-1"])}>
        Set Work History Bullets
      </button>
    </div>
  ),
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

describe("BuildResumeWorkflow accessibility", () => {
  it("has no axe violations for the baseline Select Content shell", async () => {
    const { container } = render(<BuildResumeWorkflow />, {
      wrapper: createWrapper(),
    });

    expect(await screen.findByText("1 jobs")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("has no axe violations when the active state moves to Organize Sections", async () => {
    const user = userEvent.setup();
    const { container } = render(<BuildResumeWorkflow />, {
      wrapper: createWrapper(),
    });

    await screen.findByText("1 jobs");
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(
      screen.getByRole("heading", { name: "Organize Sections" }),
    ).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("has no axe violations with in-flow create modal open and footer controls locked", async () => {
    const user = userEvent.setup();
    const { container } = render(<BuildResumeWorkflow />, {
      wrapper: createWrapper(),
    });

    await screen.findByText("1 jobs");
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
    expect(backButton).toHaveAttribute("aria-disabled", "true");
    expect(backButton).toHaveAttribute("aria-describedby");
    expect(nextButton).toBeDisabled();
    expect(nextButton).toHaveAttribute("aria-disabled", "true");
    expect(nextButton).toHaveAttribute("aria-describedby");
    expect(
      screen.getByText("Back is unavailable while bullet creation is open."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Next is unavailable while bullet creation is open."),
    ).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
