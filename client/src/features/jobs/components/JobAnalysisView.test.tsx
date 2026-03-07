import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import JobAnalysisView from "@/features/jobs/components/JobAnalysisView";
import { useGetJobAnalysisQuery } from "@/features/jobs/jobsApi";
import { useGetResumesQuery } from "@/features/resumes/resumesApi";
import type { Job } from "@/services/jobs";
import { ThemeProvider, createTheme } from "@mui/material";

// Mock the hooks
vi.mock("../jobsApi", async () => {
  const actual = await vi.importActual("../jobsApi");
  return {
    ...actual,
    useGetJobAnalysisQuery: vi.fn(),
  };
});

vi.mock("../../resumes/resumesApi", () => ({
  useGetResumesQuery: vi.fn(),
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

// Mock MUI X Gauge since it might be hard to test in JSDOM
vi.mock("@mui/x-charts/Gauge", () => ({
  Gauge: ({ value }: { value: number }) => (
    <div data-testid="mock-gauge">{value}%</div>
  ),
  gaugeClasses: { valueText: "valueText", valueArc: "valueArc" },
}));

const theme = createTheme();

// Create a minimal mock store
const store = configureStore({
  reducer: {
    // Add minimal reducers if needed, but since we mock hooks it might not be necessary
    // except to satisfy the Provider.
    dummy: (state = {}) => state,
  },
});

const mockJob: Job = {
  id: "job-123",
  company: "Tech Corp",
  title: "Software Engineer",
  jobDescription: "Looking for React and TypeScript expert.",
  keywords: [
    { canonicalId: "React", category: "TECHNICAL", frequency: 1 },
    { canonicalId: "TypeScript", category: "TECHNICAL", frequency: 1 },
  ],
  userId: "user-123",
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z",
};

const mockAnalysis = {
  score: 85,
  summary: "Strong technical match with some missing soft skills.",
  matched: [
    {
      canonicalId: "React",
      score: 1.0,
      isPriority: true,
      provenance: [
        { source: "Work History", detail: "Senior Developer at ABC" },
      ],
      category: "TECHNICAL",
    },
  ],
  missing: [
    {
      canonicalId: "Communication",
      isPriority: false,
      category: "SOFT",
    },
  ],
  suggestions: [],
  breakdown: [
    {
      id: "matched",
      title: "Matched evidence",
      kind: "matched",
      items: [
        {
          canonicalId: "React",
          category: "TECHNICAL",
          title: "React",
          matchType: "exact",
          scoreContribution: 1,
          rationale: "React appears directly in your resume evidence.",
          sourceTerms: ["React"],
          scoreFactors: [],
          evidence: [
            {
              type: "exact",
              sourceTerm: "React",
              matchedTerm: "React",
              canonicalId: "React",
              rationale: "Direct keyword match.",
              weight: 1,
            },
          ],
        },
      ],
    },
    {
      id: "missing",
      title: "Missing evidence",
      kind: "missing",
      items: [
        {
          canonicalId: "Communication",
          category: "SOFT",
          title: "Communication",
          gapType: "direct_missing",
          scoreContribution: 0,
          rationale: "No direct evidence in profile.",
          sourceTerms: ["Communication"],
          scoreFactors: [],
          evidence: [],
        },
      ],
    },
    {
      id: "advisory",
      title: "Implied recommendations",
      kind: "advisory",
      items: [
        {
          canonicalId: "Redux",
          category: "TECHNICAL",
          title: "Redux",
          gapType: "implied_recommendation",
          scoreContribution: 0,
          rationale: "React often implies Redux in role expectations.",
          sourceTerms: ["React"],
          scoreFactors: [],
          evidence: [],
        },
      ],
    },
  ],
};

describe("JobAnalysisView", () => {
  const renderWithAll = (ui: React.ReactElement) => {
    return render(
      <Provider store={store}>
        <MemoryRouter>
          <ThemeProvider theme={theme}>{ui}</ThemeProvider>
        </MemoryRouter>
      </Provider>,
    );
  };

  beforeEach(() => {
    vi.mocked(useGetResumesQuery).mockReturnValue({
      data: [],
      isLoading: false,
    } as unknown as ReturnType<typeof useGetResumesQuery>);
  });

  it("should render loading state", () => {
    vi.mocked(useGetJobAnalysisQuery).mockReturnValue({
      isLoading: true,
    } as unknown as ReturnType<typeof useGetJobAnalysisQuery>);

    renderWithAll(<JobAnalysisView job={mockJob} />);
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
  });

  it("should render error state", () => {
    vi.mocked(useGetJobAnalysisQuery).mockReturnValue({
      isLoading: false,
      error: { status: 500 },
    } as unknown as ReturnType<typeof useGetJobAnalysisQuery>);

    renderWithAll(<JobAnalysisView job={mockJob} />);
    expect(
      screen.getByText(/Failed to load match analysis/i),
    ).toBeInTheDocument();
  });

  it("should render analysis data when loaded", () => {
    vi.mocked(useGetJobAnalysisQuery).mockReturnValue({
      isLoading: false,
      data: mockAnalysis,
    } as unknown as ReturnType<typeof useGetJobAnalysisQuery>);

    renderWithAll(<JobAnalysisView job={mockJob} />);

    // Check Gauge
    expect(screen.getByTestId("mock-gauge")).toHaveTextContent("85%");

    // Check Summary
    expect(screen.getByText(mockAnalysis.summary)).toBeInTheDocument();

    // Check Matched Skills
    expect(screen.getByText("Matched Skills")).toBeInTheDocument();
    expect(screen.getAllByText("React").length).toBeGreaterThan(0);

    // Check Missing Gaps
    expect(screen.getByText("Direct Missing Gaps")).toBeInTheDocument();
    expect(screen.getAllByText("Communication").length).toBeGreaterThan(0);

    // Breakdown section
    expect(screen.getByText("Score Breakdown")).toBeInTheDocument();
  });

  it("should show alert if no job description", () => {
    const jobNoDesc = { ...mockJob, jobDescription: "" };
    renderWithAll(<JobAnalysisView job={jobNoDesc} />);
    expect(
      screen.getByText(/Add a job description to see the keyword analysis/i),
    ).toBeInTheDocument();
  });

  it("should display keywords from the job object even if analysis is loading", () => {
    vi.mocked(useGetJobAnalysisQuery).mockReturnValue({
      isLoading: true,
    } as unknown as ReturnType<typeof useGetJobAnalysisQuery>);

    renderWithAll(<JobAnalysisView job={mockJob} />);

    // Keywords section should still show counts
    expect(screen.getByText(/TECHNICAL: 2/)).toBeInTheDocument();
  });

  it("should keep phrase evidence and direct missing terms in separate transparency sections", () => {
    vi.mocked(useGetJobAnalysisQuery).mockReturnValue({
      isLoading: false,
      data: {
        ...mockAnalysis,
        breakdown: [
          {
            id: "matched",
            title: "Matched evidence",
            kind: "matched",
            items: [
              {
                canonicalId: "frontend development",
                category: "TECHNICAL",
                title: "Frontend development",
                matchType: "phrase_partial",
                scoreContribution: 0.4,
                rationale: "Partial phrase overlap detected.",
                sourceTerms: ["frontend development"],
                scoreFactors: [],
                evidence: [],
              },
            ],
          },
          {
            id: "missing",
            title: "Missing evidence",
            kind: "missing",
            items: [
              {
                canonicalId: "System Design",
                category: "TECHNICAL",
                title: "System Design",
                gapType: "phrase_gap",
                scoreContribution: 0,
                rationale: "Phrase-level gap found.",
                sourceTerms: ["system design"],
                scoreFactors: [],
                evidence: [],
              },
              {
                canonicalId: "Communication",
                category: "SOFT",
                title: "Communication",
                gapType: "direct_missing",
                scoreContribution: 0,
                rationale: "No direct evidence in profile.",
                sourceTerms: ["communication"],
                scoreFactors: [],
                evidence: [],
              },
            ],
          },
          {
            id: "advisory",
            title: "Implied recommendations",
            kind: "advisory",
            items: [
              {
                canonicalId: "Redux",
                category: "TECHNICAL",
                title: "Redux",
                gapType: "implied_recommendation",
                scoreContribution: 0,
                rationale: "React often implies Redux in role expectations.",
                sourceTerms: ["React"],
                scoreFactors: [],
                evidence: [],
              },
            ],
          },
        ],
      },
    } as unknown as ReturnType<typeof useGetJobAnalysisQuery>);

    renderWithAll(<JobAnalysisView job={mockJob} />);

    expect(screen.getByText("Phrase partials and gaps")).toBeInTheDocument();
    expect(screen.getByText("Frontend development")).toBeInTheDocument();
    expect(screen.getAllByText("System Design")).toHaveLength(1);
    expect(screen.getByText("Direct missing terms")).toBeInTheDocument();
    expect(screen.getByText("Implied recommendations")).toBeInTheDocument();
    expect(screen.getByText(/advisory only/i)).toBeInTheDocument();
  });

  it("should show a graceful fallback when additive breakdown data is unavailable", () => {
    vi.mocked(useGetJobAnalysisQuery).mockReturnValue({
      isLoading: false,
      data: {
        ...mockAnalysis,
        breakdown: [],
      },
    } as unknown as ReturnType<typeof useGetJobAnalysisQuery>);

    renderWithAll(<JobAnalysisView job={mockJob} />);

    expect(screen.getByText("Score Breakdown")).toBeInTheDocument();
    expect(
      screen.getByText(/Detailed scoring evidence is not available/i),
    ).toBeInTheDocument();
  });
});
