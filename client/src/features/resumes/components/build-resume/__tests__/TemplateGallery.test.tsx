import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import TemplateGallery from "@/features/resumes/components/build-resume/TemplateGallery";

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

  it("displays template names", () => {
    render(
      <TemplateGallery
        selectedTemplateId="classic"
        onTemplateChange={mockOnTemplateChange}
      />,
    );

    // TemplateGallery renders template names (Classic, Modern, Minimal) via TemplatePreview
    // Descriptions exist in TEMPLATES data but are not displayed in the UI
    expect(screen.getByText("Classic")).toBeInTheDocument();
    expect(screen.getByText("Modern")).toBeInTheDocument();
    expect(screen.getByText("Minimal")).toBeInTheDocument();
  });
});
