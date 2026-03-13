import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import ReviewExportStep from "@/features/resumes/components/build-resume/steps/ReviewExportStep";
import type { TemplateId, FontFamily } from "@/features/resumes/components/build-resume/types";

const dispatchMock = vi.fn();

vi.mock("../../../../../app/hooks", () => ({
  useAppDispatch: () => dispatchMock,
}));

describe("ReviewExportStep", () => {
  const defaultSavedStyling = {
    current: {
      templateId: 'classic' as TemplateId,
      themeColor: '#333333',
      fontFamily: 'Roboto' as FontFamily,
    },
  };

  beforeEach(() => {
    dispatchMock.mockReset();
  });

  it("runs save first and then export when save succeeds", async () => {
    const user = userEvent.setup();
    const calls: string[] = [];
    const onSave = vi.fn(async () => {
      calls.push("save");
    });
    const onExport = vi.fn(async () => {
      calls.push("export");
    });

    render(
      <ReviewExportStep
        selectedBulletCount={4}
        selectedJobCount={2}
        selectedSkillCount={0}
        selectedProjectCount={0}
        visibleSectionCount={3}
        templateId="classic"
        themeColor="#333333"
        fontFamily="Roboto"
        savedStylingRef={defaultSavedStyling}
        onTemplateChange={vi.fn()}
        onThemeColorChange={vi.fn()}
        onFontFamilyChange={vi.fn()}
        onResetStyling={vi.fn()}
        onPreview={vi.fn()}
        onSave={onSave}
        onExport={onExport}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Export Resume" }));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledTimes(1);
      expect(onExport).toHaveBeenCalledTimes(1);
    });
    expect(calls).toEqual(["save", "export"]);
  });

  it("shows inline save failure and blocks export when save fails", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockRejectedValue(new Error("Save failed hard"));
    const onExport = vi.fn();

    render(
      <ReviewExportStep
        selectedBulletCount={1}
        selectedJobCount={1}
        selectedSkillCount={0}
        selectedProjectCount={0}
        visibleSectionCount={2}
        templateId="classic"
        themeColor="#333333"
        fontFamily="Roboto"
        savedStylingRef={defaultSavedStyling}
        onTemplateChange={vi.fn()}
        onThemeColorChange={vi.fn()}
        onFontFamilyChange={vi.fn()}
        onResetStyling={vi.fn()}
        onPreview={vi.fn()}
        onSave={onSave}
        onExport={onExport}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Export Resume" }));

    expect(await screen.findByText("Save failed hard")).toBeInTheDocument();
    expect(onExport).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /retry/i })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Review & Export" }),
    ).toBeInTheDocument();
  });

  it("retries save from inline action without losing review context", async () => {
    const user = userEvent.setup();
    const onSave = vi
      .fn()
      .mockRejectedValueOnce(new Error("Temporary save failure"))
      .mockResolvedValueOnce(undefined);

    render(
      <ReviewExportStep
        selectedBulletCount={2}
        selectedJobCount={1}
        selectedSkillCount={0}
        selectedProjectCount={0}
        visibleSectionCount={2}
        templateId="classic"
        themeColor="#333333"
        fontFamily="Roboto"
        savedStylingRef={defaultSavedStyling}
        onTemplateChange={vi.fn()}
        onThemeColorChange={vi.fn()}
        onFontFamilyChange={vi.fn()}
        onResetStyling={vi.fn()}
        onPreview={vi.fn()}
        onSave={onSave}
        onExport={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Export Resume" }));
    expect(
      await screen.findByText("Temporary save failure"),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /retry/i }));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledTimes(2);
    });
    expect(
      screen.getByRole("heading", { name: "Review & Export" }),
    ).toBeInTheDocument();
  });
});
