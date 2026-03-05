import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AddBulletStep from "@/components/onboarding/AddBulletStep";
import { createBullet } from "@/services/bullets";
import { linkBullet } from "@/services/workHistory";

vi.mock("@/features/bullets/components/BulletForm", () => ({
  default: ({
    onSubmit,
    onClose,
  }: {
    onSubmit: (data: { text: string }, workHistoryIds: string[]) => Promise<void>;
    onClose: () => void;
  }) => (
    <div>
      <button onClick={() => void onSubmit({ text: "Built a feature" }, ["wh-1", "wh-2"])}>
        submit-bullet
      </button>
      <button onClick={onClose}>close-form</button>
    </div>
  ),
}));

vi.mock("@/services/bullets", () => ({
  createBullet: vi.fn(),
}));

vi.mock("@/services/workHistory", () => ({
  linkBullet: vi.fn(),
}));

describe("AddBulletStep", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("links selected work history entries after bullet creation", async () => {
    const user = userEvent.setup();
    const onNext = vi.fn();

    vi.mocked(createBullet).mockResolvedValue({
      id: "bullet-123",
    } as Awaited<ReturnType<typeof createBullet>>);
    vi.mocked(linkBullet).mockResolvedValue(undefined);

    render(<AddBulletStep onNext={onNext} onSkip={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "submit-bullet" }));

    expect(createBullet).toHaveBeenCalledWith({ text: "Built a feature" });
    expect(linkBullet).toHaveBeenNthCalledWith(1, "wh-1", "bullet-123");
    expect(linkBullet).toHaveBeenNthCalledWith(2, "wh-2", "bullet-123");
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it("shows service errors and does not continue when linking fails", async () => {
    const user = userEvent.setup();
    const onNext = vi.fn();

    vi.mocked(createBullet).mockResolvedValue({
      id: "bullet-123",
    } as Awaited<ReturnType<typeof createBullet>>);
    vi.mocked(linkBullet).mockRejectedValue(new Error("link failed"));

    render(<AddBulletStep onNext={onNext} onSkip={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "submit-bullet" }));

    expect(await screen.findByText("link failed")).toBeInTheDocument();
    expect(onNext).not.toHaveBeenCalled();
  });
});
