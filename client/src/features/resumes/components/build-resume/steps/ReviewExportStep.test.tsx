import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import ReviewExportStep from "@/features/resumes/components/build-resume/steps/ReviewExportStep";
import uiReducer from "@/features/ui/uiSlice";
import type { TemplateId, FontFamily } from "@/features/resumes/components/build-resume/types";

// Mock UI slice to capture snackbar calls
const createMockStore = () =>
  configureStore({
    reducer: {
      ui: uiReducer,
    },
  });

describe("ReviewExportStep", () => {
  const defaultStylingRef = {
    current: {
      templateId: 'classic' as TemplateId,
      themeColor: '#333333',
      fontFamily: 'Roboto' as FontFamily,
    },
  };

  const mockProps = {
    selectedBulletCount: 5,
    selectedJobCount: 2,
    selectedSkillCount: 3,
    selectedProjectCount: 1,
    visibleSectionCount: 3,
    // Styling props
    templateId: 'classic' as TemplateId,
    themeColor: '#333333',
    fontFamily: 'Roboto' as FontFamily,
    savedStylingRef: defaultStylingRef,
    onTemplateChange: vi.fn(),
    onThemeColorChange: vi.fn(),
    onFontFamilyChange: vi.fn(),
    onResetStyling: vi.fn(),
    // Actions
    onPreview: vi.fn(),
    onSave: vi.fn(),
    onExport: vi.fn(),
  };

  let store: ReturnType<typeof createMockStore>;

  beforeEach(() => {
    vi.clearAllMocks();
    store = createMockStore();
  });

  it("renders summary counts", () => {
    render(
      <Provider store={store}>
        <ReviewExportStep {...mockProps} />
      </Provider>,
    );
    expect(screen.getByText("5 selected bullets")).toBeDefined();
    expect(screen.getByText("2 selected work history jobs")).toBeDefined();
    expect(screen.getByText("3 visible sections")).toBeDefined();
  });

  it("triggers onSave and shows 6s snackbar on success", async () => {
    mockProps.onSave.mockResolvedValueOnce(undefined);
    render(
      <Provider store={store}>
        <ReviewExportStep {...mockProps} />
      </Provider>,
    );

    fireEvent.click(screen.getByText("Save Draft"));

    await waitFor(() => {
      expect(mockProps.onSave).toHaveBeenCalled();
    });

    const state = store.getState();
    expect(state.ui.snackbar.open).toBe(true);
    expect(state.ui.snackbar.message).toBe("Resume saved successfully");
    expect(state.ui.snackbar.autoHideDuration).toBe(6000);
  });

  it("shows Retry button and error Alert on save failure", async () => {
    mockProps.onSave.mockRejectedValueOnce(new Error("Save failed"));
    render(
      <Provider store={store}>
        <ReviewExportStep {...mockProps} />
      </Provider>,
    );

    fireEvent.click(screen.getByText("Save Draft"));

    await waitFor(() => {
      expect(screen.getByText("Save failed")).toBeDefined();
      expect(screen.getByText("RETRY")).toBeDefined();
    });

    // Test retry
    mockProps.onSave.mockResolvedValueOnce(undefined);
    fireEvent.click(screen.getByText("RETRY"));

    await waitFor(() => {
      expect(mockProps.onSave).toHaveBeenCalledTimes(2);
    });
  });

  it("shows Next Steps view after successful export", async () => {
    mockProps.onSave.mockResolvedValueOnce(undefined);
    mockProps.onExport.mockResolvedValueOnce(undefined);
    render(
      <Provider store={store}>
        <ReviewExportStep {...mockProps} />
      </Provider>,
    );

    fireEvent.click(screen.getByText("Export Resume"));

    await waitFor(() => {
      expect(screen.getByText("Resume Exported Successfully!")).toBeDefined();
      expect(
        screen.getByText("Check your downloads folder for the PDF file."),
      ).toBeDefined();
    });
  });
});
