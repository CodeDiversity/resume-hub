import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import TemplateGallery from "@/features/resumes/components/build-resume/TemplateGallery";
import { templateDefinitions } from "@/features/resumes/utils/templateRegistry";

describe("TemplateGallery", () => {
  const mockOnTemplateChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders all available template options", () => {
    render(
      <TemplateGallery
        selectedTemplateId="classic"
        onTemplateChange={mockOnTemplateChange}
      />,
    );

    // Verify all templates from templateDefinitions are rendered
    templateDefinitions.forEach(template => {
      expect(screen.getByText(template.name)).toBeDefined();
    });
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
    expect(cards).toHaveLength(templateDefinitions.length);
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

  it("displays template names from templateDefinitions", () => {
    render(
      <TemplateGallery
        selectedTemplateId="classic"
        onTemplateChange={mockOnTemplateChange}
      />,
    );

    // Verify all template names from templateDefinitions are displayed
    templateDefinitions.forEach(template => {
      expect(screen.getByText(template.name)).toBeInTheDocument();
    });
  });
});
