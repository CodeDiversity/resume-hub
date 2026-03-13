import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TailoringPanel } from "@/features/resumes/components/build-resume/TailoringPanel";
import { type Job } from "@/services/jobs";
import { type ResumeBuilderDraft } from "@/features/resumes/components/build-resume/types";
import { useResumeBuilderDraft } from "@/features/resumes/hooks/useResumeBuilderDraft";
import type { UserProfileData } from "@/features/resumes/utils/clientMatcher";
import { Proficiency } from "@/services/skills";

vi.mock("../../../../jobs/components/MatchGauge", () => ({
  MatchGauge: () => <div data-testid="match-gauge">Match Gauge</div>,
}));

const mockJob: Job = {
  id: "job-123",
  title: "Software Engineer",
  company: "Tech Co",
  jobDescription: "We need someone with React, TypeScript, and Node.js experience.",
  keywords: [
    {
      canonicalId: "React",
      category: "TECHNICAL",
      startIndex: 0,
      length: 5,
      text: "React",
    },
    {
      canonicalId: "TypeScript",
      category: "TECHNICAL",
      startIndex: 10,
      length: 10,
      text: "TypeScript",
    },
    {
      canonicalId: "Node.js",
      category: "TECHNICAL",
      startIndex: 20,
      length: 7,
      text: "Node.js",
    },
    {
      canonicalId: "AWS",
      category: "TECHNICAL",
      startIndex: 30,
      length: 3,
      text: "AWS",
    },
  ],
  createdAt: "",
  updatedAt: "",
  userId: "",
};

const mockDraft: ResumeBuilderDraft = {
  currentStep: "experience",
  metadata: { name: "My Resume", jobId: "job-123" },
  selections: {
    bulletIds: ["bullet-1"],
    workHistoryBulletIds: ["bullet-1"],
    skillIds: [],
    projectIds: [],
  },
  sections: [
    {
      type: "experience",
      title: "Experience",
      bulletIds: ["bullet-1"],
      visible: true,
      order: 0,
    },
    {
      type: "work-history",
      title: "Work History",
      bulletIds: ["bullet-1"],
      visible: true,
      order: 1,
    },
    {
      type: "skills",
      title: "Skills",
      bulletIds: [],
      visible: false,
      order: 2,
    },
  ],
  styling: {
    templateId: 'classic',
    themeColor: '#333333',
    fontFamily: 'Roboto',
  },
  bulletOverrides: {},
};

const mockProfile: UserProfileData = {
  bullets: [
    {
      id: "bullet-1",
      text: "Used React to build enterprise applications",
      strength: 1,
      userId: "",
      tags: [],
      createdAt: "",
      updatedAt: "",
    },
    {
      id: "bullet-2",
      text: "Developed TypeScript applications",
      strength: 1,
      userId: "",
      tags: [],
      createdAt: "",
      updatedAt: "",
    },
  ],
  skills: [
    {
      id: "skill-1",
      name: "React",
      proficiency: Proficiency.EXPERT,
      category: "TECHNICAL",
      userId: "",
      createdAt: "",
      updatedAt: "",
    },
    {
      id: "skill-2",
      name: "TypeScript",
      proficiency: Proficiency.ADVANCED,
      category: "TECHNICAL",
      userId: "",
      createdAt: "",
      updatedAt: "",
    },
  ],
  projects: [],
  workHistory: [
    {
      id: "wh-1",
      company: "Previous Co",
      title: "Senior Developer",
      bullets: [
        {
          id: "bullet-1",
          text: "Used React to build enterprise applications",
          strength: 1,
          userId: "",
          tags: [],
          createdAt: "",
          updatedAt: "",
        },
      ],
      startDate: "",
      endDate: null,
      userId: "",
      createdAt: "",
      updatedAt: "",
    },
  ],
};

const mockActions: ReturnType<typeof useResumeBuilderDraft>["actions"] = {
  nextStep: vi.fn(),
  previousStep: vi.fn(),
  setStep: vi.fn(),
  setMetadata: vi.fn(),
  updateMetadata: vi.fn(),
  setWorkHistoryBulletIds: vi.fn(),
  setSelectedBulletIds: vi.fn(),
  setSelectedSkillIds: vi.fn(),
  setSelectedProjectIds: vi.fn(),
  setSections: vi.fn(),
  reorderSections: vi.fn(),
  setSectionVisibility: vi.fn(),
  setTemplate: vi.fn(),
  setThemeColor: vi.fn(),
  setFontFamily: vi.fn(),
  setStyling: vi.fn(),
  resetStyling: vi.fn(),
  setBulletOverride: vi.fn(),
  editBulletOverride: vi.fn(),
  removeBulletOverride: vi.fn(),
  clearAllBulletOverrides: vi.fn(),
};

describe("TailoringPanel Handoff Continuity", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
      () =>
        ({
          width: 120,
          height: 32,
          top: 0,
          left: 0,
          right: 120,
          bottom: 32,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        }) as DOMRect,
    );
  });

  it("receives job context when passed from BuildResumeWorkflow", () => {
    // This test verifies the handoff from JobAnalysisView to builder preserves job context
    render(
      <TailoringPanel
        open={true}
        onClose={() => {}}
        job={mockJob}
        draft={mockDraft}
        actions={mockActions}
        profile={mockProfile}
        onOpenCreateBullet={() => {}}
        onOpenCreateSkill={() => {}}
      />,
    );

    // Verify TailoringPanel receives and renders with job context
    expect(screen.getByTestId("match-gauge")).toBeInTheDocument();
    expect(screen.getByText("Tailoring Insights")).toBeInTheDocument();
  });

  it("shows matched keywords from profile that match job keywords", () => {
    render(
      <TailoringPanel
        open={true}
        onClose={() => {}}
        job={mockJob}
        draft={mockDraft}
        actions={mockActions}
        profile={mockProfile}
        onOpenCreateBullet={() => {}}
        onOpenCreateSkill={() => {}}
      />,
    );

    // Should show matched keywords from profile that match job
    expect(screen.getByText("React")).toBeInTheDocument();
    expect(screen.getByText("TypeScript")).toBeInTheDocument();
  });

  it("shows content gaps (keywords in job but not in profile)", () => {
    render(
      <TailoringPanel
        open={true}
        onClose={() => {}}
        job={mockJob}
        draft={mockDraft}
        actions={mockActions}
        profile={mockProfile}
        onOpenCreateBullet={() => {}}
        onOpenCreateSkill={() => {}}
      />,
    );

    // Should show content gaps - keywords in job but not in profile
    expect(screen.getByText("Node.js")).toBeInTheDocument();
    expect(screen.getByText("AWS")).toBeInTheDocument();
  });

  it("provides add to resume action for suggested additions", () => {
    render(
      <TailoringPanel
        open={true}
        onClose={() => {}}
        job={mockJob}
        draft={mockDraft}
        actions={mockActions}
        profile={mockProfile}
        onOpenCreateBullet={() => {}}
        onOpenCreateSkill={() => {}}
      />,
    );

    // Should have add buttons for suggested additions
    expect(screen.getAllByLabelText("Add to Resume").length).toBeGreaterThan(0);
  });

  it("calls onOpenCreateBullet when selecting Add as Bullet from content gap", async () => {
    const user = userEvent.setup();
    const onOpenCreateBullet = vi.fn();

    render(
      <TailoringPanel
        open={true}
        onClose={() => {}}
        job={mockJob}
        draft={mockDraft}
        actions={mockActions}
        profile={mockProfile}
        onOpenCreateBullet={onOpenCreateBullet}
        onOpenCreateSkill={() => {}}
      />,
    );

    // Click on a content gap item (Node.js)
    await user.click(screen.getByText("Node.js"));
    // Click "Add as Bullet" to create new content
    await user.click(screen.getByText("Add as Bullet"));

    // Should trigger the callback with the keyword for new content creation
    expect(onOpenCreateBullet).toHaveBeenCalledWith(["Node.js"]);
  });

  it("displays Tailoring Insights panel with job context for handoff verification", () => {
    // This test verifies the panel is rendered correctly for handoff continuity
    // The key is that TailoringPanel receives job and draft and renders appropriately
    render(
      <TailoringPanel
        open={true}
        onClose={() => {}}
        job={mockJob}
        draft={mockDraft}
        actions={mockActions}
        profile={mockProfile}
        onOpenCreateBullet={() => {}}
        onOpenCreateSkill={() => {}}
      />,
    );

    // Verify the panel is properly rendering for handoff verification
    expect(screen.getByText("Tailoring Insights")).toBeInTheDocument();
    expect(screen.getByTestId("match-gauge")).toBeInTheDocument();
    expect(screen.getByText("Selected Highlights")).toBeInTheDocument();
    expect(screen.getByText("Suggested Additions")).toBeInTheDocument();
    expect(screen.getByText("Content Gaps")).toBeInTheDocument();
  });
});
