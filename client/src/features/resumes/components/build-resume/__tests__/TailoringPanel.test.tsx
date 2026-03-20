import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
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
  id: "job-1",
  title: "Software Engineer",
  company: "Tech Co",
  jobDescription: "We need someone with React and TypeScript experience.",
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
  ],
  createdAt: "",
  updatedAt: "",
  userId: "",
};

const mockDraft: ResumeBuilderDraft = {
  currentStep: "personal-info",
  metadata: { name: "My Resume", jobId: "job-1" },
  selections: {
    bulletIds: [],
    workHistoryBulletIds: ["bullet-1"],
    skillIds: [],
    projectIds: [],
  },
  sections: [
    {
      type: "experience",
      title: "Experience",
      bulletIds: [],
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
      text: "Used React to build apps",
      strength: 0,
      userId: "",
      tags: [],
      createdAt: "",
      updatedAt: "",
    },
    {
      id: "bullet-2",
      text: "Worked with TypeScript",
      strength: 0,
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
      title: "Dev",
      bullets: [
        {
          id: "bullet-1",
          text: "Used React to build apps",
          strength: 0,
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
    {
      id: "wh-2",
      company: "Another Co",
      title: "Senior Dev",
      bullets: [
        {
          id: "bullet-2",
          text: "Worked with TypeScript",
          strength: 0,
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

describe("TailoringPanel", () => {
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

  it("renders correctly when open", () => {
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

    expect(screen.getByText("Tailoring Insights")).toBeInTheDocument();
    expect(screen.getByTestId("match-gauge")).toBeInTheDocument();
    expect(screen.getByText("Selected Highlights")).toBeInTheDocument();
    expect(screen.getByText("Suggested Additions")).toBeInTheDocument();
    expect(screen.getByText("Content Gaps")).toBeInTheDocument();
  });

  it("shows matched keywords from draft", () => {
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

    expect(screen.getByText("React")).toBeInTheDocument();
  });

  it("shows suggested additions from profile", () => {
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

    expect(screen.getByText("TypeScript")).toBeInTheDocument();
    expect(screen.getByLabelText("Add to Resume")).toBeInTheDocument();
  });

  it("shows content gaps not in profile", () => {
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

    expect(screen.getByText("Node.js")).toBeInTheDocument();
  });

  it("calls handleAddContent and updates draft when adding a suggestion", () => {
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

    fireEvent.click(screen.getByLabelText("Add to Resume"));

    expect(mockActions.setWorkHistoryBulletIds).toHaveBeenCalledWith([
      "bullet-1",
      "bullet-2",
    ]);
  });

  it("calls onOpenCreateBullet when selecting Add as Bullet from a content gap menu", async () => {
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

    await user.click(screen.getByText("Node.js"));
    await user.click(screen.getByText("Add as Bullet"));

    expect(onOpenCreateBullet).toHaveBeenCalledWith(["Node.js"]);
  });

  it("calls onClose when clicking done button", () => {
    const onClose = vi.fn();
    render(
      <TailoringPanel
        open={true}
        onClose={onClose}
        job={mockJob}
        draft={mockDraft}
        actions={mockActions}
        profile={mockProfile}
        onOpenCreateBullet={() => {}}
        onOpenCreateSkill={() => {}}
      />,
    );

    fireEvent.click(screen.getByText("Done"));
    expect(onClose).toHaveBeenCalled();
  });
});
