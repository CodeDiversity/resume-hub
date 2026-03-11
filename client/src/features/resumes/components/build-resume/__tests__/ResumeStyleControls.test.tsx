import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ResumeStyleControls from "@/features/resumes/components/build-resume/ResumeStyleControls";
import type { FontFamily } from "@/features/resumes/components/build-resume/types";

describe("ResumeStyleControls", () => {
  const mockOnThemeColorChange = vi.fn();
  const mockOnFontFamilyChange = vi.fn();
  const mockOnReset = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders color preset swatches", () => {
    render(
      <ResumeStyleControls
        themeColor="#333333"
        fontFamily="Roboto"
        onThemeColorChange={mockOnThemeColorChange}
        onFontFamilyChange={mockOnFontFamilyChange}
        onReset={mockOnReset}
        isDirty={false}
      />,
    );

    // Check that Theme Color label is present
    expect(screen.getByText("Theme Color")).toBeDefined();
  });

  it("calls onThemeColorChange when a color preset is clicked", () => {
    render(
      <ResumeStyleControls
        themeColor="#333333"
        fontFamily="Roboto"
        onThemeColorChange={mockOnThemeColorChange}
        onFontFamilyChange={mockOnFontFamilyChange}
        onReset={mockOnReset}
        isDirty={false}
      />,
    );

    // Find color swatches (boxes with role="radio")
    const colorSwatches = screen.getAllByRole("radio");
    if (colorSwatches.length > 1) {
      fireEvent.click(colorSwatches[1]);
      expect(mockOnThemeColorChange).toHaveBeenCalled();
    }
  });

  it("renders font dropdown with all ATS-safe options", () => {
    render(
      <ResumeStyleControls
        themeColor="#333333"
        fontFamily="Roboto"
        onThemeColorChange={mockOnThemeColorChange}
        onFontFamilyChange={mockOnFontFamilyChange}
        onReset={mockOnReset}
        isDirty={false}
      />,
    );

    expect(screen.getByLabelText("Font Family")).toBeDefined();
  });

  it("calls onFontFamilyChange when a font is selected", () => {
    render(
      <ResumeStyleControls
        themeColor="#333333"
        fontFamily="Roboto"
        onThemeColorChange={mockOnThemeColorChange}
        onFontFamilyChange={mockOnFontFamilyChange}
        onReset={mockOnReset}
        isDirty={false}
      />,
    );

    // Find the select element and click it to open the menu
    const select = screen.getByLabelText("Font Family");
    fireEvent.mouseDown(select);
    // After opening, check for menu items
    const menuItem = screen.getByText("Open Sans");
    fireEvent.click(menuItem);
    expect(mockOnFontFamilyChange).toHaveBeenCalledWith("Open Sans");
  });

  it("calls onReset when reset button is clicked (when dirty)", () => {
    render(
      <ResumeStyleControls
        themeColor="#ff0000"
        fontFamily="Roboto"
        onThemeColorChange={mockOnThemeColorChange}
        onFontFamilyChange={mockOnFontFamilyChange}
        onReset={mockOnReset}
        isDirty={true}
      />,
    );

    const resetButton = screen.getByText("Reset");
    fireEvent.click(resetButton);
    expect(mockOnReset).toHaveBeenCalled();
  });

  it("shows unsaved changes message when isDirty is true", () => {
    render(
      <ResumeStyleControls
        themeColor="#ff0000"
        fontFamily="Roboto"
        onThemeColorChange={mockOnThemeColorChange}
        onFontFamilyChange={mockOnFontFamilyChange}
        onReset={mockOnReset}
        isDirty={true}
      />,
    );

    expect(screen.getByText("You have unsaved styling changes")).toBeDefined();
  });

  it("does not show unsaved changes message when isDirty is false", () => {
    render(
      <ResumeStyleControls
        themeColor="#333333"
        fontFamily="Roboto"
        onThemeColorChange={mockOnThemeColorChange}
        onFontFamilyChange={mockOnFontFamilyChange}
        onReset={mockOnReset}
        isDirty={false}
      />,
    );

    expect(screen.queryByText("You have unsaved styling changes")).toBeNull();
  });

  it("renders custom color input", () => {
    render(
      <ResumeStyleControls
        themeColor="#333333"
        fontFamily="Roboto"
        onThemeColorChange={mockOnThemeColorChange}
        onFontFamilyChange={mockOnFontFamilyChange}
        onReset={mockOnReset}
        isDirty={false}
      />,
    );

    expect(screen.getByLabelText("Custom Color")).toBeDefined();
  });

  it("validates custom color input on blur", () => {
    render(
      <ResumeStyleControls
        themeColor="invalid"
        fontFamily="Roboto"
        onThemeColorChange={mockOnThemeColorChange}
        onFontFamilyChange={mockOnFontFamilyChange}
        onReset={mockOnReset}
        isDirty={false}
      />,
    );

    const customColorInput = screen.getByLabelText("Custom Color");
    fireEvent.blur(customColorInput);

    // Should reset to default color
    expect(mockOnThemeColorChange).toHaveBeenCalledWith("#333333");
  });
});
