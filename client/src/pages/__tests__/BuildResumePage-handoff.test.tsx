import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import BuildResumePage from "@/pages/BuildResumePage";
import type { Resume } from "@/services/resumes";
import builderReducer from "@/features/resumes/redux/builderSlice";

// Mock the ResumeBuilder component to verify props passed
vi.mock("@/features/resumes/components/ResumeBuilder", () => ({
  default: ({ resume, initialJobId, onSaved }: { resume?: Resume; initialJobId?: string; onSaved?: (resume: Resume) => void }) => (
    <div data-testid="resume-builder">
      <span data-testid="initial-job-id">{initialJobId || "none"}</span>
      <span data-testid="resume-provided">{resume ? "yes" : "no"}</span>
      <span data-testid="on-saved-provided">{onSaved ? "yes" : "no"}</span>
    </div>
  ),
}));

// Mock the API hooks
vi.mock("@/features/resumes/resumesApi", () => ({
  useGetResumeQuery: vi.fn().mockReturnValue({
    data: undefined,
    isLoading: false,
    error: null,
  }),
}));

// Mock useGetJobsQuery
vi.mock("@/features/jobs/jobsApi", () => ({
  useGetJobsQuery: vi.fn().mockReturnValue({
    data: [],
    isLoading: false,
  }),
}));

// Mock useGetSkillsQuery
vi.mock("@/features/skills/skillsApi", () => ({
  useGetSkillsQuery: vi.fn().mockReturnValue({
    data: [],
    isLoading: false,
  }),
}));

// Mock getProjects
vi.mock("@/services/projects", () => ({
  getProjects: vi.fn().mockResolvedValue([]),
}));

// Mock getWorkHistoryList
vi.mock("@/services/workHistory", () => ({
  getWorkHistoryList: vi.fn().mockResolvedValue([]),
}));

const createTestStore = () =>
  configureStore({
    reducer: {
      builder: builderReducer,
    },
  });

describe("BuildResumePage Handoff", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderWithProviders = (ui: React.ReactElement, initialEntries: string[] = ["/"]) => {
    const store = createTestStore();
    return render(
      <Provider store={store}>
        <MemoryRouter initialEntries={initialEntries}>
          {ui}
        </MemoryRouter>
      </Provider>,
    );
  };

  it("extracts job parameter from URL and passes to ResumeBuilder", async () => {
    renderWithProviders(
      <Routes>
        <Route path="/build-resume" element={<BuildResumePage />} />
      </Routes>,
      ["/build-resume?job=job-123"]
    );

    await waitFor(() => {
      expect(screen.getByTestId("resume-builder")).toBeInTheDocument();
    });

    // Verify job ID is extracted from URL and passed to ResumeBuilder
    expect(screen.getByTestId("initial-job-id")).toHaveTextContent("job-123");
  });

  it("passes resume object to ResumeBuilder when resume ID is in URL", async () => {
    // Mock the API to return a resume
    const { useGetResumeQuery } = await import("@/features/resumes/resumesApi");
    vi.mocked(useGetResumeQuery).mockReturnValue({
      data: { id: "resume-1", name: "Test Resume", userId: "user-1", selectedBullets: [], sections: [], createdAt: "", updatedAt: "" },
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useGetResumeQuery>);

    render(
      <Provider store={createTestStore()}>
        <MemoryRouter initialEntries={["/build-resume?resume=resume-1"]}>
          <Routes>
            <Route path="/build-resume" element={<BuildResumePage />} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("resume-builder")).toBeInTheDocument();
    });

    // Verify resume is passed through
    expect(screen.getByTestId("resume-provided")).toHaveTextContent("yes");
  });

  it("passes onSaved callback to ResumeBuilder", async () => {
    render(
      <Provider store={createTestStore()}>
        <MemoryRouter initialEntries={["/build-resume"]}>
          <Routes>
            <Route path="/build-resume" element={<BuildResumePage />} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("resume-builder")).toBeInTheDocument();
    });

    // Verify onSaved callback is passed
    expect(screen.getByTestId("on-saved-provided")).toHaveTextContent("yes");
  });

  it("handles complete handoff URL from JobAnalysisView with job parameter", async () => {
    // This URL represents a complete handoff from analysis suggestion
    render(
      <MemoryRouter
        initialEntries={[
          "/build-resume?job=job-123&autoAdd=bullet-456&keyword=AWS&tailoring=true",
        ]}
      >
        <Routes>
          <Route path="/build-resume" element={<BuildResumePage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("resume-builder")).toBeInTheDocument();
    });

    // Job ID should be extracted from URL and passed to ResumeBuilder
    expect(screen.getByTestId("initial-job-id")).toHaveTextContent("job-123");
  });

  it("works without job parameter for standalone resume creation", async () => {
    render(
      <Provider store={createTestStore()}>
        <MemoryRouter initialEntries={["/build-resume"]}>
          <Routes>
            <Route path="/build-resume" element={<BuildResumePage />} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("resume-builder")).toBeInTheDocument();
    });

    // Without job parameter, should render builder with no initialJobId
    expect(screen.getByTestId("initial-job-id")).toHaveTextContent("none");
  });

  it("preserves job parameter across navigation (URL-driven)", async () => {
    // Initial render with job parameter
    const { unmount } = render(
      <MemoryRouter initialEntries={["/build-resume?job=job-123"]}>
        <Routes>
          <Route path="/build-resume" element={<BuildResumePage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("resume-builder")).toBeInTheDocument();
    });

    // Unmount and remount with same URL to simulate navigation
    unmount();

    const { getByTestId } = render(
      <MemoryRouter initialEntries={["/build-resume?job=job-123"]}>
        <Routes>
          <Route path="/build-resume" element={<BuildResumePage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(getByTestId("resume-builder")).toBeInTheDocument();
    });

    // Job parameter should persist from URL
    expect(getByTestId("initial-job-id")).toHaveTextContent("job-123");
  });
});
