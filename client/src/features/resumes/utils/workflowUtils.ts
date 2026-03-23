import type { Resume, ResumeSection } from "@/services/resumes";
import {
  createEmptyCoverLetterDraft,
} from "@/features/resumes/components/build-resume/types";
import type {
  ResumeBuilderDraft,
  ResumeBuilderStyling,
  ResumeSectionNode,
  TemplateId,
  FontFamily,
} from "@/features/resumes/components/build-resume/types";

// Default styling constants - must match shared/src/resume-template-config.ts
export const DEFAULT_TEMPLATE_CONFIG = {
  templateId: 'classic',
  themeColor: '#333333',
  fontFamily: 'Roboto',
} as const;

export const ALLOWED_TEMPLATE_IDS = ['classic', 'modern', 'minimal', 'two-column', 'executive', 'bold'] as const;
export const ALLOWED_FONT_FAMILIES = ['Roboto', 'Open Sans', 'Lato', 'Arial', 'Inter', 'Source Sans 3', 'Lora', 'Montserrat'] as const;

export function isValidHexColor(color: string): boolean {
  return /^#(?:[0-9A-Fa-f]{6})$/.test(color);
}

export function isValidTemplateId(templateId: string): templateId is TemplateId {
  return (ALLOWED_TEMPLATE_IDS as readonly string[]).includes(templateId);
}

export function isValidFontFamily(fontFamily: string): fontFamily is FontFamily {
  return (ALLOWED_FONT_FAMILIES as readonly string[]).includes(fontFamily);
}

export function normalizeTemplateConfig(config: {
  templateId?: string | null;
  themeColor?: string | null;
  fontFamily?: string | null;
}): ResumeBuilderStyling {
  const normalizedThemeColor = isValidHexColor(config.themeColor ?? '')
    ? config.themeColor as string
    : DEFAULT_TEMPLATE_CONFIG.themeColor;

  return {
    templateId: isValidTemplateId(config.templateId ?? '')
      ? config.templateId as TemplateId
      : DEFAULT_TEMPLATE_CONFIG.templateId,
    themeColor: normalizedThemeColor,
    fontFamily: isValidFontFamily(config.fontFamily ?? '')
      ? config.fontFamily as FontFamily
      : DEFAULT_TEMPLATE_CONFIG.fontFamily,
  };
}

export const DEFAULT_SECTIONS: ResumeSectionNode[] = [
  {
    title: "Work History",
    bulletIds: [],
    visible: true,
    order: 0,
    type: "work-history",
  },
  { title: "Skills", bulletIds: [], visible: true, order: 1, type: "skills" },
  {
    title: "Projects",
    bulletIds: [],
    visible: true,
    order: 2,
    type: "projects",
  },
  {
    title: "Training",
    bulletIds: [],
    visible: true,
    order: 3,
    type: "training",
  },
  {
    title: "Education",
    bulletIds: [],
    visible: true,
    order: 4,
    type: "education",
  },
];

export const isWorkHistorySection = (section: ResumeSectionNode): boolean =>
  section.type === "work-history" || section.title === "Work History";

export function toInitialSections(resume?: Resume): ResumeSectionNode[] {
  if (!resume?.sections?.length) {
    return DEFAULT_SECTIONS;
  }
  const sections = (resume.sections as ResumeSection[]).map((section: ResumeSection, index: number) => ({
    title: section.title,
    bulletIds: [...section.bulletIds],
    visible: section.visible !== false,
    type: section.type,
    order: index,
  }));

  // Deduplicate work history sections
  const workHistoryIndices: number[] = [];
  sections.forEach((section, index) => {
    if (section.type === 'work-history' || section.title === 'Work History') {
      workHistoryIndices.push(index);
    }
  });

  if (workHistoryIndices.length > 1) {
    const firstWorkHistoryIndex = workHistoryIndices[0];
    return sections.filter((_, index) => !workHistoryIndices.includes(index) || index === firstWorkHistoryIndex);
  }
  return sections;
}

export function toInitialWorkHistoryBulletIds(resume?: Resume): string[] {
  if (!resume?.sections?.length) {
    return [];
  }
  const workHistorySection = (resume.sections as ResumeSection[]).find(
    (section: ResumeSection) =>
      section.type === "work-history" || section.title === "Work History",
  );
  return workHistorySection ? [...workHistorySection.bulletIds] : [];
}

export function toInitialSkillIds(resume?: Resume): string[] {
  if (!resume?.sections?.length) {
    return [];
  }
  const skillsSection = (resume.sections as ResumeSection[]).find(
    (section: ResumeSection) => section.type === "skills" || section.title === "Skills",
  );
  return skillsSection ? [...skillsSection.bulletIds] : [];
}

export function toInitialProjectIds(resume?: Resume): string[] {
  if (!resume?.sections?.length) {
    return [];
  }
  const projectsSection = (resume.sections as ResumeSection[]).find(
    (section: ResumeSection) => section.type === "projects" || section.title === "Projects",
  );
  return projectsSection ? [...projectsSection.bulletIds] : [];
}

export function mergeWorkHistoryBulletsIntoSections(
  sections: ResumeSectionNode[],
  workHistoryBulletIds: string[],
): ResumeSectionNode[] {
  return sections.map((section) => {
    if (!isWorkHistorySection(section)) {
      return section;
    }
    if (section.visible === false) {
      if (section.bulletIds.length === 0) {
        return section;
      }
      return { ...section, bulletIds: [] };
    }
    const nextIds = [...workHistoryBulletIds];
    if (
      section.bulletIds.length === nextIds.length &&
      section.bulletIds.every((id, index) => id === nextIds[index])
    ) {
      return section;
    }
    return { ...section, bulletIds: nextIds };
  });
}

export function mergeSkillsIntoSections(
  sections: ResumeSectionNode[],
  skillIds: string[],
): ResumeSectionNode[] {
  return sections.map((section) => {
    if (section.type !== "skills") {
      return section;
    }
    const nextIds = [...skillIds];
    if (
      section.bulletIds.length === nextIds.length &&
      section.bulletIds.every((id, index) => id === nextIds[index])
    ) {
      return section;
    }
    return { ...section, bulletIds: nextIds };
  });
}

export function mergeProjectsIntoSections(
  sections: ResumeSectionNode[],
  projectIds: string[],
): ResumeSectionNode[] {
  return sections.map((section) => {
    if (section.type !== "projects") {
      return section;
    }
    const nextIds = [...projectIds];
    if (
      section.bulletIds.length === nextIds.length &&
      section.bulletIds.every((id, index) => id === nextIds[index])
    ) {
      return section;
    }
    return { ...section, bulletIds: nextIds };
  });
}

export function toInitialDraft(
  resume?: Resume,
  initialJobId?: string,
): ResumeBuilderDraft {
  const normalizedStyling = normalizeTemplateConfig({
    templateId: resume?.templateId,
    themeColor: resume?.themeColor,
    fontFamily: resume?.fontFamily,
  });

  return {
    currentStep: "personal-info",
    metadata: {
      name: resume?.name ?? "",
      jobId: resume?.jobId ?? initialJobId,
    },
    header: {
      headerDisplayName: resume?.headerDisplayName,
      headerTitle: resume?.headerTitle,
      headerEmail: resume?.headerEmail,
      headerPhone: resume?.headerPhone,
      headerLinkedIn: resume?.headerLinkedIn,
      headerWebsite: resume?.headerWebsite,
      headerLocation: resume?.headerLocation,
    },
    selections: {
      bulletIds: [...(resume?.selectedBullets ?? [])],
      workHistoryBulletIds: toInitialWorkHistoryBulletIds(resume),
      skillIds: toInitialSkillIds(resume),
      projectIds: toInitialProjectIds(resume),
    },
    sections: toInitialSections(resume),
    styling: normalizedStyling,
    coverLetter: createEmptyCoverLetterDraft(),
    bulletOverrides: {},
  };
}
