import { describe, it, expect } from "vitest";
import {
  ALLOWED_TEMPLATE_IDS,
  ALLOWED_FONT_FAMILIES,
  isValidTemplateId,
  isValidFontFamily,
} from "@shared/resume-template-config";

// Re-import FONT_OPTIONS from ResumeStyleControls to verify it matches
// We test the integration by checking the shared config and type alignment

describe("Template Integration Tests", () => {
  describe("ALLOWED_TEMPLATE_IDS", () => {
    it("contains 6 template IDs", () => {
      expect(ALLOWED_TEMPLATE_IDS).toHaveLength(6);
    });

    it("contains classic, modern, minimal, two-column, executive, bold", () => {
      expect(ALLOWED_TEMPLATE_IDS).toContain("classic");
      expect(ALLOWED_TEMPLATE_IDS).toContain("modern");
      expect(ALLOWED_TEMPLATE_IDS).toContain("minimal");
      expect(ALLOWED_TEMPLATE_IDS).toContain("two-column");
      expect(ALLOWED_TEMPLATE_IDS).toContain("executive");
      expect(ALLOWED_TEMPLATE_IDS).toContain("bold");
    });
  });

  describe("ALLOWED_FONT_FAMILIES", () => {
    it("contains 8 font families", () => {
      expect(ALLOWED_FONT_FAMILIES).toHaveLength(8);
    });

    it("contains all required fonts including Arial", () => {
      expect(ALLOWED_FONT_FAMILIES).toContain("Roboto");
      expect(ALLOWED_FONT_FAMILIES).toContain("Open Sans");
      expect(ALLOWED_FONT_FAMILIES).toContain("Lato");
      expect(ALLOWED_FONT_FAMILIES).toContain("Arial");
      expect(ALLOWED_FONT_FAMILIES).toContain("Inter");
      expect(ALLOWED_FONT_FAMILIES).toContain("Source Sans 3");
      expect(ALLOWED_FONT_FAMILIES).toContain("Lora");
      expect(ALLOWED_FONT_FAMILIES).toContain("Montserrat");
    });
  });

  describe("isValidTemplateId", () => {
    it("returns true for classic", () => {
      expect(isValidTemplateId("classic")).toBe(true);
    });

    it("returns true for modern", () => {
      expect(isValidTemplateId("modern")).toBe(true);
    });

    it("returns true for minimal", () => {
      expect(isValidTemplateId("minimal")).toBe(true);
    });

    it("returns true for two-column", () => {
      expect(isValidTemplateId("two-column")).toBe(true);
    });

    it("returns true for executive", () => {
      expect(isValidTemplateId("executive")).toBe(true);
    });

    it("returns true for bold", () => {
      expect(isValidTemplateId("bold")).toBe(true);
    });

    it("returns false for invalid template ID", () => {
      expect(isValidTemplateId("nonexistent")).toBe(false);
      expect(isValidTemplateId("")).toBe(false);
    });
  });

  describe("isValidFontFamily", () => {
    it("returns true for all 8 font families", () => {
      ALLOWED_FONT_FAMILIES.forEach((font) => {
        expect(isValidFontFamily(font)).toBe(true);
      });
    });

    it("returns true for Arial", () => {
      expect(isValidFontFamily("Arial")).toBe(true);
    });

    it("returns false for invalid font family", () => {
      expect(isValidFontFamily("Comic Sans")).toBe(false);
      expect(isValidFontFamily("")).toBe(false);
    });
  });

  describe("FontFamily type alignment", () => {
    it("FontFamily type in types.ts includes all ALLOWED_FONT_FAMILIES values", () => {
      // This test ensures the client FontFamily type matches the shared config
      // The type should allow all fonts in ALLOWED_FONT_FAMILIES
      const testFont: import("../types").FontFamily = "Arial";
      expect(testFont).toBe("Arial");

      // Verify all fonts can be assigned
      const fonts: import("../types").FontFamily[] = [
        "Roboto",
        "Open Sans",
        "Lato",
        "Arial",
        "Inter",
        "Source Sans 3",
        "Lora",
        "Montserrat",
      ];
      expect(fonts).toHaveLength(8);
    });
  });
});
