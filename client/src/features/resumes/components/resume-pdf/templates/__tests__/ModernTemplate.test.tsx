import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { CSSProperties, ReactNode } from "react";
import { ModernTemplate } from "../ModernTemplate";

// Helper to flatten style arrays (React-PDF uses arrays for style props)
const flattenStyle = (style: CSSProperties | CSSProperties[] | undefined): CSSProperties => {
  if (!style) return {};
  if (Array.isArray(style)) {
    return Object.assign({}, ...style);
  }
  return style;
};

// Mock react-pdf to avoid rendering issues in JSDOM
vi.mock("@react-pdf/renderer", () => ({
  Document: ({ children }: MockPdfElementProps) => (
    <div data-testid="pdf-document">{children}</div>
  ),
  Page: ({ children, style }: MockPdfElementProps) => (
    <div data-testid="pdf-page" style={flattenStyle(style)}>
      {children}
    </div>
  ),
  View: ({ children, style }: MockPdfElementProps) => (
    <div data-testid="pdf-view" style={flattenStyle(style)}>
      {children}
    </div>
  ),
  Text: ({ children, style }: MockPdfElementProps) => (
    <div data-testid="pdf-text" style={flattenStyle(style)}>
      {children}
    </div>
  ),
  Link: ({ children, style, src }: MockPdfElementProps) => (
    <a data-testid="pdf-link" style={flattenStyle(style)} href={src}>
      {children}
    </a>
  ),
  StyleSheet: {
    create: <T extends object>(styles: T) => styles,
  },
  Font: {
    register: vi.fn(),
  },
}));

interface MockPdfElementProps {
  children?: ReactNode;
  style?: CSSProperties;
  src?: string;
}

describe("ModernTemplate", () => {
  const mockContacts = [
    { text: "john@example.com", href: "mailto:john@example.com" },
    { text: "(555) 123-4567", href: "tel:+15551234567" },
    { text: "New York, NY" },
  ];

  it("does not render 'Resume Snapshot' label in the header", () => {
    const { container } = render(
      <ModernTemplate
        name="John Doe"
        email="john@example.com"
        phone="(555) 123-4567"
        address="New York, NY"
        job={{
          id: "1",
          title: "Software Engineer",
          company: "Tech Inc",
          description: "",
          userId: "1",
          createdAt: "",
          updatedAt: "",
        }}
        bullets={[]}
        sections={[]}
        visibleSections={[]}
        sectionBullets={new Map()}
        workHistory={[]}
        skills={[]}
        projects={[]}
        education={[]}
        training={[]}
        themeColor="#2563eb"
      />,
    );

    expect(container.textContent).not.toContain("Resume Snapshot");
  });

  it("renders contact pills with outlined styling (transparent background, theme border)", () => {
    const { getAllByTestId } = render(
      <ModernTemplate
        name="John Doe"
        email="john@example.com"
        phone="(555) 123-4567"
        address="New York, NY"
        job={{
          id: "1",
          title: "Software Engineer",
          company: "Tech Inc",
          description: "",
          userId: "1",
          createdAt: "",
          updatedAt: "",
        }}
        bullets={[]}
        sections={[]}
        visibleSections={[]}
        sectionBullets={new Map()}
        workHistory={[]}
        skills={[]}
        projects={[]}
        education={[]}
        training={[]}
        themeColor="#2563eb"
      />,
    );

    const views = getAllByTestId("pdf-view");
    // Contact pills have transparent background (outlined style, not white fill)
    const pillViews = views.filter((view) => {
      const style = flattenStyle((view as HTMLElement).style);
      return style.backgroundColor === "transparent";
    });

    // We have 3 contacts, so should have 3 pill views with transparent background
    expect(pillViews.length).toBe(3);
  });

  it("renders name and title in header", () => {
    render(
      <ModernTemplate
        name="John Doe"
        email="john@example.com"
        phone="(555) 123-4567"
        address="New York, NY"
        job={{
          id: "1",
          title: "Software Engineer",
          company: "Tech Inc",
          description: "",
          userId: "1",
          createdAt: "",
          updatedAt: "",
        }}
        bullets={[]}
        sections={[]}
        visibleSections={[]}
        sectionBullets={new Map()}
        workHistory={[]}
        skills={[]}
        projects={[]}
        education={[]}
        training={[]}
        themeColor="#2563eb"
      />,
    );

    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText(/Software Engineer/)).toBeInTheDocument();
  });
});
