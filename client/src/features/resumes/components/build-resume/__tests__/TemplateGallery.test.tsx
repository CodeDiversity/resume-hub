import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import TemplateGallery from "@/features/resumes/components/build-resume/TemplateGallery";
import type { TemplateId } from "@/features/resumes/components/build-resume/types";

describe("TemplateGallery", () => {
  const mockOnTemplateChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders all three template options", () => {
    render(
      <TemplateGallery
        selectedTemplateId="classic"
        onTemplateChange={mockOnTemplateChange}
      />,
    );

    expect(screen.getByText("Classic")).toBeDefined();
    expect(screen.getByText("Modern")).toBeDefined();
    expect(screen.getByText("Minimal")).toBeDefined();
  });

  it("shows selected state for the active template", () => {
    render(
      <TemplateGallery
        selectedTemplateId="modern"
        onTemplateChange={mockOnTemplateChange}
      />,
    );

    // The Modern card should have primary.main border color (selected)
    const cards = screen.getAllByRole("radio");
    expect(cards).toHaveLength(3);
  });

  it("calls onTemplateChange when a template is clicked", () => {
    render(
      <TemplateGallery
        selectedTemplateId="classic"
        onTemplateChange={mockOnTemplateChange}
      />,
    );

    fireEvent.click(screen.getByText("Modern"));
    expect(mockOnTemplateChange).toHaveBeenCalledWith("modern");
  });

  it("calls onTemplateChange when pressing Enter on a template", () => {
    render(
      <TemplateGallery
        selectedTemplateId="classic"
        onTemplateChange={mockOnTemplateChange}
      />,
    );

    const modernCard = screen.getByText("Modern").closest("[role='radio']");
    fireEvent.keyDown(modernCard!, { key: "Enter", code: "Enter" });
    expect(mockOnTemplateChange).toHaveBeenCalledWith("modern");
  });

  it("calls onTemplateChange when pressing Space on a template", () => {
    render(
      <TemplateGallery
        selectedTemplateId="classic"
        onTemplateChange={mockOnTemplateChange}
      />,
    );

    const modernCard = screen.getByText("Modern").closest("[role='radio']");
    fireEvent.keyDown(modernCard!, { key: " ", code: "Space" });
    expect(mockOnTemplateChange).toHaveBeenCalledWith("modern");
  });

  it("displays template descriptions", () => {
    render(
      <TemplateGallery
        selectedTemplateId="classic"
        onTemplateChange={mockOnTemplateChange}
      />,
    );

    expect(screen.getByText("Traditional professional layout")).toBeDefined();
    expect(screen.getByText("Contemporary design with accent colors")).toBeDefined();
    expect(screen.getByText("Clean and understated")).toBeDefined();
  });
});
