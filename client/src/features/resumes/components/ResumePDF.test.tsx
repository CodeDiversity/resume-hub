import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { CSSProperties, ReactNode } from "react";
import ResumePDF from "@/features/resumes/components/ResumePDF";
import { RESUME_STYLES } from "@/features/resumes/utils/resumeStyles";

interface MockPdfElementProps {
  children?: ReactNode;
  style?: CSSProperties;
  src?: string;
}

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

describe("ResumePDF", () => {
  const mockProps = {
    name: "John Doe",
    job: {
      id: "1",
      title: "Software Engineer",
      company: "Tech Inc",
      description: "",
      userId: "1",
      createdAt: "",
      updatedAt: "",
    },
    bullets: [
      {
        id: "b1",
        text: "Developed features",
        strength: 3,
        tags: [],
        sectionId: "s1",
        userId: "1",
        createdAt: "",
        updatedAt: "",
      },
    ],
    sections: [{ title: "Experience", bulletIds: ["b1"], visible: true }],
  };

  it("renders with the correct font family in styles", () => {
    const { getByTestId } = render(<ResumePDF {...mockProps} />);
    const page = getByTestId("pdf-page");
    expect(page.style.fontFamily).toBe(RESUME_STYLES.FONT_FAMILY);
  });

  it("uses the standardized bullet symbol", () => {
    const { getAllByTestId } = render(<ResumePDF {...mockProps} />);
    const texts = getAllByTestId("pdf-text");
    const bulletText = texts.find(
      (t) => t.textContent === RESUME_STYLES.BULLET_SYMBOL,
    );
    expect(bulletText).toBeDefined();
  });

  it("renders the header correctly", () => {
    const { getByText } = render(<ResumePDF {...mockProps} />);
    expect(getByText("John Doe")).toBeDefined();
    expect(getByText(/Software Engineer/)).toBeDefined();
    expect(getByText(/Tech Inc/)).toBeDefined();
  });

  it.each(["classic", "modern", "minimal"] as const)(
    "renders resume-owned header fields for the %s template",
    (templateId) => {
      render(
        <ResumePDF
          {...mockProps}
          templateId={templateId}
          name="Internal Resume Name"
          email="fallback@example.com"
          phone="555-999-0000"
          address="New York, NY"
          header={{
            headerDisplayName: "Taylor Jones",
            headerTitle: "Senior Product Designer",
            headerEmail: "taylor@example.com",
            headerPhone: "(555) 123-4567",
            headerLinkedIn: "https://www.linkedin.com/in/taylor-jones",
            headerWebsite: "https://taylorjones.dev",
            headerLocation: "Brooklyn, NY",
          }}
        />,
      );

      expect(screen.getByText("Taylor Jones")).toBeInTheDocument();
      expect(screen.getByText("Senior Product Designer")).toBeInTheDocument();
      expect(screen.queryByText("Internal Resume Name")).not.toBeInTheDocument();
      expect(screen.queryByText("fallback@example.com")).not.toBeInTheDocument();
      expect(screen.getByText("taylor@example.com")).toBeInTheDocument();
      expect(screen.getByText("(555) 123-4567")).toBeInTheDocument();
      expect(screen.getByText("Brooklyn, NY")).toBeInTheDocument();

      const links = screen.getAllByTestId("pdf-link");
      const hrefs = links.map((link) => link.getAttribute("href"));

      expect(hrefs).toContain("mailto:taylor@example.com");
      expect(hrefs).toContain("tel:(555) 123-4567");
      expect(hrefs).toContain("https://www.linkedin.com/in/taylor-jones");
      expect(hrefs).toContain("https://taylorjones.dev");
      expect(screen.getByText("LinkedIn")).toBeInTheDocument();
      expect(screen.getByText("Website")).toBeInTheDocument();
    },
  );

  it.each(["classic", "modern", "minimal"] as const)(
    "does not fall back to legacy metadata when a blank header is provided for the %s template",
    (templateId) => {
      render(
        <ResumePDF
          name="Internal Resume Name"
          email="fallback@example.com"
          phone="555-999-0000"
          address="New York, NY"
          job={mockProps.job}
          bullets={[]}
          sections={[]}
          templateId={templateId}
          header={{
            headerDisplayName: "",
            headerTitle: "",
            headerEmail: "",
            headerPhone: "",
            headerLinkedIn: "",
            headerWebsite: "",
            headerLocation: "",
          }}
        />,
      );

      expect(screen.queryByText("Internal Resume Name")).not.toBeInTheDocument();
      expect(screen.queryByText("Software Engineer")).not.toBeInTheDocument();
      expect(screen.queryByText("Tech Inc")).not.toBeInTheDocument();
      expect(screen.queryByText("fallback@example.com")).not.toBeInTheDocument();
      expect(screen.queryByText("555-999-0000")).not.toBeInTheDocument();
      expect(screen.queryByText("New York, NY")).not.toBeInTheDocument();
      expect(screen.queryAllByTestId("pdf-link")).toHaveLength(0);
    },
  );

  it("renders canonical text only (never draft overrides)", () => {
    const bullets = [
      {
        id: "b1",
        text: "Canonical bullet text",
        strength: 3,
        tags: [],
        sectionId: "s1",
        userId: "1",
        createdAt: "",
        updatedAt: "",
      },
    ];

    const { getByText } = render(
      <ResumePDF
        name="John Doe"
        bullets={bullets}
        sections={[{ title: "Experience", bulletIds: ["b1"], visible: true }]}
      />,
    );

    // Should show canonical text
    expect(getByText("Canonical bullet text")).toBeInTheDocument();
  });

  it("filters missing bullet IDs consistently with other surfaces", () => {
    const bullets = [
      {
        id: "b1",
        text: "Valid bullet",
        strength: 3,
        tags: [],
        sectionId: "s1",
        userId: "1",
        createdAt: "",
        updatedAt: "",
      },
    ];

    const { getByText } = render(
      <ResumePDF
        name="John Doe"
        bullets={bullets}
        sections={[{ title: "Experience", bulletIds: ["b1", "missing-id"], visible: true }]}
      />,
    );

    // Only valid bullet should be rendered
    expect(getByText("Valid bullet")).toBeInTheDocument();
  });
});
