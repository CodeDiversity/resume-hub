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

  it("renders canonical text when no overrides provided", () => {
    const bullets = [
      {
        id: "b-1",
        text: "Original bullet text",
        strength: 4,
        userId: "u1",
        tags: [],
        createdAt: "",
        updatedAt: "",
      },
    ];

    render(
      <ResumePreview
        open
        onClose={vi.fn()}
        name="Candidate Name"
        bullets={bullets}
        sections={[{ title: "Experience", bulletIds: ["b-1"], visible: true }]}
      />,
    );

    expect(screen.getByText("Original bullet text")).toBeInTheDocument();
  });

  it("renders override text when overrides provided (builder context)", () => {
    const bullets = [
      {
        id: "b-1",
        text: "Original bullet text",
        strength: 4,
        userId: "u1",
        tags: [],
        createdAt: "",
        updatedAt: "",
      },
    ];

    const overrides = {
      "b-1": {
        bulletId: "b-1",
        originalText: "Original bullet text",
        rewrittenText: "AI optimized bullet text",
        rationale: "Improved wording",
        source: "ai-rewrite" as const,
        timestamp: Date.now(),
      },
    };

    render(
      <ResumePreview
        open
        onClose={vi.fn()}
        name="Candidate Name"
        bullets={bullets}
        sections={[{ title: "Experience", bulletIds: ["b-1"], visible: true }]}
        bulletOverrides={overrides}
      />,
    );

    // Shows override text, not original
    expect(screen.getByText("AI optimized bullet text")).toBeInTheDocument();
    expect(screen.queryByText("Original bullet text")).not.toBeInTheDocument();
  });

  it("filters missing bullet IDs consistently with other surfaces", () => {
    const bullets = [
      {
        id: "b-1",
        text: "Valid bullet",
        strength: 4,
        userId: "u1",
        tags: [],
        createdAt: "",
        updatedAt: "",
      },
    ];

    // Section references b-1 (exists) and missing-id (does not exist)
    render(
      <ResumePreview
        open
        onClose={vi.fn()}
        name="Candidate Name"
        bullets={bullets}
        sections={[{ title: "Experience", bulletIds: ["b-1", "missing-id"], visible: true }]}
      />,
    );

    // Only valid bullet should be rendered
    expect(screen.getByText("Valid bullet")).toBeInTheDocument();
  });
});
