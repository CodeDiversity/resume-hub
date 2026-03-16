import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import React from "react";

import BuildResumeWorkflow from "@/features/resumes/components/build-resume/BuildResumeWorkflow";
import builderReducer from "@/features/resumes/redux/builderSlice";
import uiReducer from "@/features/ui/uiSlice";
import * as useFeatureFlagModule from "@/features/feature-flags/useFeatureFlag";

// Mock the feature flags module
vi.mock("@/features/feature-flags/useFeatureFlag", () => ({
  useAiEnabled: vi.fn(),
}));

const { useGetJobsQueryMock } = vi.hoisted(() => ({
  useGetJobsQueryMock: vi.fn(),
}));

const createBulletUnwrapMock = vi.fn();
const createBulletMutationMock = vi.fn(() => ({
  unwrap: createBulletUnwrapMock,
}));
const linkBulletMutationMock = vi.fn();

const createTestStore = () =>
  configureStore({
    reducer: {
      builder: builderReducer,
      ui: uiReducer,
    },
  });

vi.mock("@/services/workHistory", () => ({
  getWorkHistoryList: vi.fn().mockResolvedValue([]),
}));

vi.mock("@/features/jobs/jobsApi", () => ({
  useGetJobsQuery: useGetJobsQueryMock,
}));

vi.mock("@/features/bullets/bulletsApi", () => ({
  useGetBulletsQuery: vi.fn(() => ({ data: [], isLoading: false })),
  useCreateBulletMutation: vi.fn(() => [createBulletMutationMock]),
  useUpdateBulletMutation: vi.fn(() => [vi.fn()]),
  useLinkBulletToWorkHistoryMutation: vi.fn(() => [linkBulletMutationMock]),
}));

vi.mock("@/features/resumes/resumesApi", () => ({
  useCreateResumeMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
  useUpdateResumeMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
}));

vi.mock("@/features/skills/skillsApi", () => ({
  useCreateSkillMutation: vi.fn(() => [vi.fn()]),
}));

vi.mock("@/features/resumes/components/WorkHistorySelector", () => ({
  default: ({
    selectedBulletIds,
    onSelectionChange,
    highlightedBulletId,
    expandedWorkHistoryId,
  }: {
    selectedBulletIds: string[];
    onSelectionChange: (ids: string[]) => void;
    highlightedBulletId?: string;
    expandedWorkHistoryId?: string;
  }) => (
    <div>
      <div>WorkHistorySelectorCount:{selectedBulletIds.length}</div>
      <button
        type="button"
        onClick={() => onSelectionChange([])}
      >
        Set Work History Bullets
      </button>
    </div>
  ),
}));

vi.mock(
  "@/features/resumes/components/build-resume/steps/SelectSkillsStep",
  () => ({
    SelectSkillsStep: () => <div>SelectSkillsStep</div>,
  }),
);

vi.mock(
  "@/features/resumes/components/build-resume/steps/SelectProjectsStep",
  () => ({
    SelectProjectsStep: () => <div>SelectProjectsStep</div>,
  }),
);

vi.mock("@/features/resumes/components/ResumePreview", () => ({
  default: () => <div>ResumePreview</div>,
}));

vi.mock("@/features/resumes/components/build-resume/ResumePdfPreviewPane", () => ({
  default: () => <div>ResumePdfPreviewPane</div>,
}));

vi.mock("@/features/resumes/components/build-resume/TailoringPanel", () => ({
  TailoringPanel: () => null,
}));

vi.mock("@/features/bullets/components/BulletForm", () => ({
  default: vi.fn(() => null),
}));

vi.mock("@/features/skills/SkillEditModal", () => ({
  default: vi.fn(() => null),
}));

vi.mock("@/features/resumes/components/build-resume/AiRewriteDialog", () => ({
  AiRewriteDialog: () => null,
}));

vi.mock("@/services/profile", () => ({
  getProfile: vi.fn(),
}));

// Test profile data for mocking
const mockProfileData = {
  id: "user-1",
  email: "taylor@example.com",
  fullName: "Taylor Smith",
  phone: "2125551234",
  city: "New York",
  state: "NY",
  linkedInUrl: "https://www.linkedin.com/in/taylor-smith",
  portfolioUrl: "https://taylor.dev",
};

function renderWithProviders(ui: React.ReactElement) {
  const testStore = createTestStore();
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return {
    ...render(
      <Provider store={testStore}>
        <QueryClientProvider client={queryClient}>
          {ui}
        </QueryClientProvider>
      </Provider>
    ),
    store: testStore,
  };
}

describe("BuildResumeWorkflow profile auto-population", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useGetJobsQueryMock.mockReturnValue({ data: [], isLoading: false });
  });

  it("fetches profile when resume is undefined (new resume) - HEADAP-01", async () => {
    const { getProfile } = await import("@/services/profile");
    vi.mocked(getProfile).mockResolvedValue(mockProfileData);

    renderWithProviders(<BuildResumeWorkflow />);

    await waitFor(() => {
      expect(getProfile).toHaveBeenCalled();
    });
  });

  it("populates header fields from profile data - HEADAP-02", async () => {
    const { getProfile } = await import("@/services/profile");
    vi.mocked(getProfile).mockResolvedValue(mockProfileData);

    renderWithProviders(<BuildResumeWorkflow />);

    await waitFor(() => {
      expect(getProfile).toHaveBeenCalled();
    });

    // Wait for the draft to be updated with profile data
    await waitFor(() => {
      // The header should be populated - we check the ContactHeaderStep renders the values
      expect(screen.getByLabelText(/full name/i)).toHaveValue("Taylor Smith");
      expect(screen.getByLabelText(/email/i)).toHaveValue("taylor@example.com");
    });
  });

  it("does NOT fetch profile when resume is defined (existing resume) - HEADAP-03", async () => {
    const { getProfile } = await import("@/services/profile");
    vi.mocked(getProfile).mockResolvedValue(mockProfileData);

    // Pass an existing resume to the component
    const existingResume = {
      id: "resume-1",
      name: "My Resume",
      userId: "user-1",
      headerDisplayName: "Existing Name",
      headerEmail: "existing@example.com",
      headerPhone: "",
      headerLinkedIn: "",
      headerWebsite: "",
      headerLocation: "",
      templateId: "classic",
      themeColor: "#333333",
      fontFamily: "Roboto",
      sections: [],
      selectedBullets: [],
    };

    renderWithProviders(<BuildResumeWorkflow resume={existingResume} />);

    // Give some time for any effects to potentially run
    await new Promise(resolve => setTimeout(resolve, 100));

    // getProfile should NOT have been called for existing resume
    expect(getProfile).not.toHaveBeenCalled();
  });

  it("missing profile fields default to empty string - HEADAP-04", async () => {
    const { getProfile } = await import("@/services/profile");
    // Profile with some missing fields
    const partialProfile = {
      id: "user-1",
      email: "taylor@example.com",
      fullName: null, // missing
      phone: null, // missing
      city: null, // missing
      state: null, // missing
      linkedInUrl: null, // missing
      portfolioUrl: null, // missing
    };
    vi.mocked(getProfile).mockResolvedValue(partialProfile as any);

    renderWithProviders(<BuildResumeWorkflow />);

    await waitFor(() => {
      expect(getProfile).toHaveBeenCalled();
    });

    // Missing fields should default to empty string, not null
    await waitFor(() => {
      expect(screen.getByLabelText(/full name/i)).toHaveValue("");
      expect(screen.getByLabelText(/phone/i)).toHaveValue("");
      expect(screen.getByLabelText(/location/i)).toHaveValue("");
      expect(screen.getByLabelText(/linkedin/i)).toHaveValue("");
      expect(screen.getByLabelText(/website/i)).toHaveValue("");
    });
  });

  it("shows loading state while fetching profile - HEADAP-06", async () => {
    const { getProfile } = await import("@/services/profile");
    // Create a promise that we can control
    let resolveProfile: (value: typeof mockProfileData) => void;
    const profilePromise = new Promise<typeof mockProfileData>((resolve) => {
      resolveProfile = resolve;
    });
    vi.mocked(getProfile).mockReturnValue(profilePromise);

    const { container } = renderWithProviders(<BuildResumeWorkflow />);

    // Initially, skeleton loaders should be visible (isProfileLoading = true)
    // The ContactHeaderStep should show Skeleton components when loading
    // We need to wait a tick for the effect to trigger
    await new Promise(resolve => setTimeout(resolve, 0));

    // Check for skeleton elements (MUI Skeleton renders as div with MuiSkeleton class)
    const skeletons = container.querySelectorAll('.MuiSkeleton-root');
    expect(skeletons.length).toBeGreaterThan(0);

    // Now resolve the profile
    resolveProfile!(mockProfileData);

    await waitFor(() => {
      // After loading, skeletons should be gone
      const skeletonsAfter = container.querySelectorAll('.MuiSkeleton-root');
      expect(skeletonsAfter.length).toBe(0);
    });
  });
});
