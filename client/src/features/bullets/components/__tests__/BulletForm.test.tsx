import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BulletForm from "@/features/bullets/components/BulletForm";
import { getWorkHistoryList } from "@/services/workHistory";

vi.mock("@/services/workHistory", () => ({
  getWorkHistoryList: vi.fn().mockResolvedValue([]),
}));

describe("BulletForm", () => {
  it("allows typing in the bullet text field while create dialog is open", async () => {
    const user = userEvent.setup();

    render(
      <BulletForm
        open
        onClose={vi.fn()}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
      />,
    );

    const bulletText = await screen.findByLabelText(/bullet text/i);
    await user.type(bulletText, "Implemented a reliable migration path");

    expect(bulletText).toHaveValue("Implemented a reliable migration path");
  }, 10000);

  it("normalizes non-array initialTags values without crashing", async () => {
    const user = userEvent.setup();

    render(
      <BulletForm
        open
        onClose={vi.fn()}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
        initialTags={"impact" as unknown as string[]}
      />,
    );

    const bulletText = await screen.findByLabelText(/bullet text/i);
    await user.type(bulletText, "Shipped a resilient migration rollout");

    expect(bulletText).toHaveValue("Shipped a resilient migration rollout");
    expect(screen.getAllByText("impact").length).toBeGreaterThan(0);
  }, 10000);

  it("does not emit key-prop spread warning when linking work history", async () => {
    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);

    vi.mocked(getWorkHistoryList).mockResolvedValueOnce([
      {
        id: "work-1",
        company: "Acme Inc",
        title: "Software Engineer",
        startDate: "2023-01-01",
        endDate: null,
        location: "NYC",
        description: "Built features",
        userId: "user-1",
        createdAt: "2023-01-01T00:00:00.000Z",
        updatedAt: "2023-01-01T00:00:00.000Z",
      },
    ]);

    render(
      <BulletForm
        open
        onClose={vi.fn()}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
        bullet={{
          id: "bullet-1",
          text: "Existing linked bullet",
          strength: 3,
          userId: "user-1",
          tags: [],
          workHistories: [
            {
              id: "work-1",
              company: "Acme Inc",
              title: "Software Engineer",
            },
          ],
          createdAt: "2023-01-01T00:00:00.000Z",
          updatedAt: "2023-01-01T00:00:00.000Z",
        }}
      />,
    );

    await screen.findByDisplayValue("Existing linked bullet");
    expect(screen.getByText(/acme inc - software engineer/i)).toBeInTheDocument();
    const hasKeySpreadWarning = consoleErrorSpy.mock.calls.some((args) =>
      args.some(
        (arg) =>
          typeof arg === "string" &&
          arg.includes('A props object containing a "key" prop is being spread into JSX'),
      ),
    );
    expect(hasKeySpreadWarning).toBe(false);

    consoleErrorSpy.mockRestore();
  });
});
