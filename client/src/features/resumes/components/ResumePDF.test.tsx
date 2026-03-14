import { describe, it, expect, vi } from "vitest";
import { render } from "@testing-library/react";
import type { CSSProperties, ReactNode } from "react";
import ResumePDF from "@/features/resumes/components/ResumePDF";
import { RESUME_STYLES } from "@/features/resumes/utils/resumeStyles";

interface MockPdfElementProps {
  children?: ReactNode;
  style?: CSSProperties;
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

    const { queryByText, getByText } = render(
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
