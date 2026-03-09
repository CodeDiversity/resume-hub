import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import JobAnalysisView from "@/features/jobs/components/JobAnalysisView";
import { useSharedJobAnalysis } from "@/features/jobs/hooks/useSharedJobAnalysis";
import { useGetResumesQuery } from "@/features/resumes/resumesApi";
import type { Job } from "@/services/jobs";
import { ThemeProvider, createTheme } from "@mui/material";
import type { JobAnalysis } from "@shared/analysis.schema";

// Mock the hooks
vi.mock("../hooks/useSharedJobAnalysis", () => ({
  useSharedJobAnalysis: vi.fn(),
}));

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
    { text: "React", category: "TECHNICAL", startIndex: 0, length: 5, canonicalId: "react" },
    { text: "TypeScript", category: "TECHNICAL", startIndex: 0, length: 10, canonicalId: "typescript" },
  ],
  userId: "user-123",
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z",
};

const mockAnalysis: JobAnalysis = {
  score: 85,
  summary: "Strong technical match with some missing soft skills.",
  matched: [
    {
      canonicalId: "React",
      score: 1.0,
      isPriority: true,
      provenance: [
        { source: "WorkHistory", detail: "Senior Developer at ABC" },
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
  keywords: [
    { text: "React", category: "TECHNICAL", startIndex: 0, length: 5, canonicalId: "react" },
    { text: "TypeScript", category: "TECHNICAL", startIndex: 0, length: 10, canonicalId: "typescript" },
  ],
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
  const mockUseSharedJobAnalysis = vi.mocked(useSharedJobAnalysis);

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
    vi.clearAllMocks();
    vi.mocked(useGetResumesQuery).mockReturnValue({
      data: [],
      isLoading: false,
    } as unknown as ReturnType<typeof useGetResumesQuery>);
  });

  it("should render loading state", () => {
    mockUseSharedJobAnalysis.mockReturnValue({
      state: { status: "loading" },
      data: null,
      isLoading: true,
      isRefreshing: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
      isFetching: false,
    });

    renderWithAll(<JobAnalysisView job={mockJob} />);
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
  });

  it("should render error state with retry button", () => {
    const mockError = new Error("Network error");
    mockUseSharedJobAnalysis.mockReturnValue({
      state: { status: "error", error: mockError },
      data: null,
      isLoading: false,
      isRefreshing: false,
      isError: true,
      error: mockError,
      refetch: vi.fn(),
      isFetching: false,
    });

    renderWithAll(<JobAnalysisView job={mockJob} />);
    expect(
      screen.getByText(/Failed to load match analysis/i),
    ).toBeInTheDocument();
    // Check for retry button
    expect(screen.getByText("Retry")).toBeInTheDocument();
  });

  it("should render analysis data when loaded", () => {
    mockUseSharedJobAnalysis.mockReturnValue({
      state: { status: "success", data: mockAnalysis },
      data: mockAnalysis,
      isLoading: false,
      isRefreshing: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
      isFetching: false,
    });

    renderWithAll(<JobAnalysisView job={mockJob} />);

    // Check Gauge
    expect(screen.getByTestId("mock-gauge")).toHaveTextContent("85%");

    // Check Summary
    expect(screen.getByText(mockAnalysis.summary)).toBeInTheDocument();

    // Check Matched Skills
    expect(screen.getByText("Matched Skills")).toBeInTheDocument();
    expect(screen.getAllByText("React").length).toBeGreaterThan(0);

    // Check Missing Gaps
    expect(screen.getByText("Direct Missing")).toBeInTheDocument();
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
    mockUseSharedJobAnalysis.mockReturnValue({
      state: { status: "loading" },
      data: null,
      isLoading: true,
      isRefreshing: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
      isFetching: false,
    });

    renderWithAll(<JobAnalysisView job={mockJob} />);

    // Keywords section should still show counts
    expect(screen.getByText(/TECHNICAL: 2/)).toBeInTheDocument();
  });

  it("should keep phrase evidence and direct missing terms in separate transparency sections", () => {
    mockUseSharedJobAnalysis.mockReturnValue({
      state: {
        status: "success",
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
      },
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
      isLoading: false,
      isRefreshing: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
      isFetching: false,
    });

    renderWithAll(<JobAnalysisView job={mockJob} />);

    expect(screen.getByText("Phrase partials and gaps")).toBeInTheDocument();
    expect(screen.getByText("Frontend development")).toBeInTheDocument();
    expect(screen.getAllByText("System Design")).toHaveLength(1);
    expect(screen.getByText("Direct missing terms")).toBeInTheDocument();
    expect(screen.getByText("Implied recommendations")).toBeInTheDocument();
    expect(screen.getByText(/advisory only/i)).toBeInTheDocument();
  });

  it("should show a graceful fallback when additive breakdown data is unavailable", () => {
    mockUseSharedJobAnalysis.mockReturnValue({
      state: {
        status: "success",
        data: {
          ...mockAnalysis,
          breakdown: [],
        },
      },
      data: {
        ...mockAnalysis,
        breakdown: [],
      },
      isLoading: false,
      isRefreshing: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
      isFetching: false,
    });

    renderWithAll(<JobAnalysisView job={mockJob} />);

    expect(screen.getByText("Score Breakdown")).toBeInTheDocument();
    expect(
      screen.getByText(/Detailed scoring evidence is not available/i),
    ).toBeInTheDocument();
  });

  it("should render empty state when analysis is not available", () => {
    mockUseSharedJobAnalysis.mockReturnValue({
      state: { status: "empty" },
      data: null,
      isLoading: false,
      isRefreshing: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
      isFetching: false,
    });

    renderWithAll(<JobAnalysisView job={mockJob} />);

    expect(
      screen.getByText(/No analysis available/i),
    ).toBeInTheDocument();
  });

  it("should show refreshing indicator when query is refreshing", () => {
    mockUseSharedJobAnalysis.mockReturnValue({
      state: { status: "refreshing" },
      data: mockAnalysis,
      isLoading: false,
      isRefreshing: true,
      isError: false,
      error: null,
      refetch: vi.fn(),
      isFetching: true,
    });

    renderWithAll(<JobAnalysisView job={mockJob} />);

    // Should show the gauge and content during refresh
    expect(screen.getByTestId("mock-gauge")).toHaveTextContent("85%");
  });

  it("should call refetch when retry button is clicked in error state", () => {
    const mockRefetch = vi.fn();
    const mockError = new Error("Network error");
    mockUseSharedJobAnalysis.mockReturnValue({
      state: { status: "error", error: mockError },
      data: null,
      isLoading: false,
      isRefreshing: false,
      isError: true,
      error: mockError,
      refetch: mockRefetch,
      isFetching: false,
    });

    renderWithAll(<JobAnalysisView job={mockJob} />);

    // Click the retry button
    const retryButton = screen.getByText("Retry");
    retryButton.click();

    expect(mockRefetch).toHaveBeenCalled();
  });
});
