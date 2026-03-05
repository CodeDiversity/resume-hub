import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BulletForm from "@/features/bullets/components/BulletForm";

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
  });
});
