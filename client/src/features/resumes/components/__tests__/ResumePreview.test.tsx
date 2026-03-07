import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import ResumePreview from "@/features/resumes/components/ResumePreview";

describe("ResumePreview", () => {
  it("renders a single dialog heading level without nested h6 elements", () => {
    render(
      <ResumePreview
        open
        onClose={vi.fn()}
        name="Candidate Name"
        bullets={[]}
        sections={[]}
      />,
    );

    const titleHeading = screen.getByRole("heading", { level: 2, name: /resume preview/i });
    expect(within(titleHeading).queryByRole("heading", { level: 6 })).toBeNull();
  });
});
