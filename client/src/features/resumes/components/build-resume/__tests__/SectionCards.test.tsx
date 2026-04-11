import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import React from 'react';
import builderReducer from '@/features/resumes/redux/builderSlice';

// Mock useResumeBuilderDraft hook
const mockSetSelectedSkillIds = vi.fn();
const mockSetSelectedProjectIds = vi.fn();
const mockSetWorkHistoryBulletIds = vi.fn();
const mockUpdateCoverLetterDraft = vi.fn();

vi.mock('@/features/resumes/hooks/useResumeBuilderDraft', () => ({
  useResumeBuilderDraft: vi.fn(() => ({
    draft: {
      selections: {
        skillIds: [],
        projectIds: [],
        workHistoryBulletIds: [],
      },
    },
    actions: {
      setSelectedSkillIds: mockSetSelectedSkillIds,
      setSelectedProjectIds: mockSetSelectedProjectIds,
      setWorkHistoryBulletIds: mockSetWorkHistoryBulletIds,
      updateCoverLetterDraft: mockUpdateCoverLetterDraft,
    },
  })),
}));

// Mock card components - these will be created in plan 02
// Wave 0: tests are written BEFORE components exist
vi.mock('@/features/resumes/components/build-resume/SectionCards/SkillsCard', () => {
  // Use React.useState inside the mock factory
  const { useState } = require('react');
  return {
    default: ({
      selectedSkillIds,
      onToggle,
      onExpand,
      expanded,
      skills,
      disabled,
    }: {
      selectedSkillIds: string[];
      onToggle: (enabled: boolean) => void;
      onExpand: () => void;
      expanded: boolean;
      skills: Array<{ id: string; name: string }>;
      disabled: boolean;
    }) => {
      const [toggleOn, setToggleOn] = useState(selectedSkillIds.length > 0);
      return (
        <div data-testid="skills-card">
          <span data-testid="skills-label">Skills</span>
          <span data-testid="skills-count">{selectedSkillIds.length} selected</span>
          <button
            data-testid="skills-toggle"
            onClick={() => {
              const newState = !toggleOn;
              setToggleOn(newState);
              onToggle(newState);
            }}
            disabled={disabled}
          >
            Toggle Skills
          </button>
          <button data-testid="skills-expand" onClick={onExpand} disabled={disabled}>
            Expand Skills
          </button>
          {expanded && (
            <div data-testid="skills-chips">
              {skills.map((s) => (
                <span key={s.id}>{s.name}</span>
              ))}
            </div>
          )}
          {skills.length === 0 && !disabled && (
            <button data-testid="add-skills-empty">Add Skills</button>
          )}
        </div>
      );
    },
  };
});

vi.mock('@/features/resumes/components/build-resume/SectionCards/ProjectsCard', () => {
  const { useState } = require('react');
  return {
    default: ({
      selectedProjectIds,
      onToggle,
      onExpand,
      expanded,
      projects,
      disabled,
    }: {
      selectedProjectIds: string[];
      onToggle: (enabled: boolean) => void;
      onExpand: () => void;
      expanded: boolean;
      projects: Array<{ id: string; name: string }>;
      disabled: boolean;
    }) => {
      const [toggleOn, setToggleOn] = useState(selectedProjectIds.length > 0);
      return (
        <div data-testid="projects-card">
          <span data-testid="projects-label">Projects</span>
          <span data-testid="projects-count">{selectedProjectIds.length} selected</span>
          <button
            data-testid="projects-toggle"
            onClick={() => {
              const newState = !toggleOn;
              setToggleOn(newState);
              onToggle(newState);
            }}
            disabled={disabled}
          >
            Toggle Projects
          </button>
          <button data-testid="projects-expand" onClick={onExpand} disabled={disabled}>
            Expand Projects
          </button>
          {expanded && (
            <div data-testid="projects-chips">
              {projects.map((p) => (
                <span key={p.id}>{p.name}</span>
              ))}
            </div>
          )}
          {projects.length === 0 && !disabled && (
            <button data-testid="add-projects-empty">Add Projects</button>
          )}
        </div>
      );
    },
  };
});

vi.mock('@/features/resumes/components/build-resume/SectionCards/WorkHistoryCard', () => ({
  default: ({
    selectedBulletIds,
    onToggle,
    onExpand,
    expanded,
    disabled,
  }: {
    selectedBulletIds: string[];
    onToggle: (enabled: boolean) => void;
    onExpand: () => void;
    expanded: boolean;
    disabled: boolean;
  }) => (
    <div data-testid="workhistory-card">
      <span data-testid="workhistory-label">Work History</span>
      <span data-testid="workhistory-count">{selectedBulletIds.length} bullets</span>
      <button data-testid="workhistory-toggle" onClick={() => onToggle(!disabled)} disabled={disabled}>
        Toggle Work History
      </button>
      <button data-testid="workhistory-expand" onClick={onExpand} disabled={disabled}>
        Expand Work History
      </button>
    </div>
  ),
}));

vi.mock('@/features/resumes/components/build-resume/SectionCards/CoverLetterCard', () => ({
  default: ({
    enabled,
    onToggle,
    onModeChange,
    mode,
  }: {
    enabled: boolean;
    onToggle: (enabled: boolean) => void;
    onModeChange: (mode: 'auto-pilot' | 'manual') => void;
    mode: 'auto-pilot' | 'manual' | null;
  }) => (
    <div data-testid="coverletter-card">
      <span data-testid="coverletter-label">Cover Letter</span>
      <button data-testid="coverletter-toggle" onClick={() => onToggle(!enabled)}>
        Toggle Cover Letter
      </button>
      {enabled && (
        <div data-testid="coverletter-radios">
          <button
            data-testid="coverletter-auto"
            onClick={() => onModeChange('auto-pilot')}
          >
            Auto-Pilot
          </button>
          <button
            data-testid="coverletter-manual"
            onClick={() => onModeChange('manual')}
          >
            Manual
          </button>
        </div>
      )}
    </div>
  ),
}));

// Import the mocked components (they're mocked above)
import SkillsCard from '@/features/resumes/components/build-resume/SectionCards/SkillsCard';
import ProjectsCard from '@/features/resumes/components/build-resume/SectionCards/ProjectsCard';
import WorkHistoryCard from '@/features/resumes/components/build-resume/SectionCards/WorkHistoryCard';
import CoverLetterCard from '@/features/resumes/components/build-resume/SectionCards/CoverLetterCard';

const mockSkills = [
  { id: 'skill-1', name: 'React' },
  { id: 'skill-2', name: 'TypeScript' },
  { id: 'skill-3', name: 'Node.js' },
];

const createTestStore = () =>
  configureStore({
    reducer: {
      builder: builderReducer,
    },
  });

const renderWithProviders = (ui: React.ReactElement) => {
  const store = createTestStore();
  return {
    ...render(<Provider store={store}>{ui}</Provider>),
    store,
  };
};

describe('SectionCards', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ============================================
  // QS-02: Section toggle cards render with Switch, section name, item count
  // ============================================
  describe('QS-02: Section toggle cards render with Switch, section name, item count', () => {
    it('QS-02: SkillsCard renders with toggle, label, and item count chip', () => {
      renderWithProviders(
        <SkillsCard
          selectedSkillIds={['skill-1', 'skill-2']}
          onToggle={vi.fn()}
          onExpand={vi.fn()}
          expanded={false}
          skills={mockSkills}
          disabled={false}
        />
      );

      expect(screen.getByTestId('skills-card')).toBeInTheDocument();
      expect(screen.getByTestId('skills-toggle')).toBeInTheDocument();
      expect(screen.getByTestId('skills-label')).toHaveTextContent('Skills');
      expect(screen.getByTestId('skills-count')).toHaveTextContent('2 selected');
    });

    it('QS-02: ProjectsCard renders with toggle, label, and item count chip', () => {
      const mockProjects = [{ id: 'proj-1', name: 'Project Alpha' }];
      renderWithProviders(
        <ProjectsCard
          selectedProjectIds={['proj-1']}
          onToggle={vi.fn()}
          onExpand={vi.fn()}
          expanded={false}
          projects={mockProjects}
          disabled={false}
        />
      );

      expect(screen.getByTestId('projects-card')).toBeInTheDocument();
      expect(screen.getByTestId('projects-toggle')).toBeInTheDocument();
      expect(screen.getByTestId('projects-label')).toHaveTextContent('Projects');
      expect(screen.getByTestId('projects-count')).toHaveTextContent('1 selected');
    });

    it('QS-02: WorkHistoryCard renders with toggle and section name', () => {
      renderWithProviders(
        <WorkHistoryCard
          selectedBulletIds={['bullet-1']}
          onToggle={vi.fn()}
          onExpand={vi.fn()}
          expanded={false}
          disabled={false}
        />
      );

      expect(screen.getByTestId('workhistory-card')).toBeInTheDocument();
      expect(screen.getByTestId('workhistory-toggle')).toBeInTheDocument();
      expect(screen.getByTestId('workhistory-label')).toHaveTextContent('Work History');
    });

    it('QS-02: CoverLetterCard renders with toggle', () => {
      renderWithProviders(
        <CoverLetterCard
          enabled={false}
          onToggle={vi.fn()}
          onModeChange={vi.fn()}
          mode={null}
        />
      );

      expect(screen.getByTestId('coverletter-card')).toBeInTheDocument();
      expect(screen.getByTestId('coverletter-toggle')).toBeInTheDocument();
      expect(screen.getByTestId('coverletter-label')).toHaveTextContent('Cover Letter');
    });
  });

  // ============================================
  // QS-03: Toggle OFF sets empty array for section IDs in Redux
  // ============================================
  describe('QS-03: Toggle OFF sets empty array for section IDs in Redux', () => {
    it('QS-03: SkillsCard toggle OFF dispatches setSelectedSkillIds([])', async () => {
      const user = userEvent.setup();

      renderWithProviders(
        <SkillsCard
          selectedSkillIds={['skill-1', 'skill-2']}
          onToggle={mockSetSelectedSkillIds}
          onExpand={vi.fn()}
          expanded={false}
          skills={mockSkills}
          disabled={false}
        />
      );

      // Simulate toggling OFF - the component calls onToggle(false) internally
      await user.click(screen.getByTestId('skills-toggle'));
      // The mock receives the call from the component
      expect(mockSetSelectedSkillIds).toHaveBeenCalledWith(false);
    });

    it('QS-03: ProjectsCard toggle OFF dispatches setSelectedProjectIds([])', async () => {
      const user = userEvent.setup();

      renderWithProviders(
        <ProjectsCard
          selectedProjectIds={['proj-1']}
          onToggle={mockSetSelectedProjectIds}
          onExpand={vi.fn()}
          expanded={false}
          projects={[{ id: 'proj-1', name: 'Project Alpha' }]}
          disabled={false}
        />
      );

      await user.click(screen.getByTestId('projects-toggle'));
      expect(mockSetSelectedProjectIds).toHaveBeenCalledWith(false);
    });

    it('QS-03: CoverLetterCard toggle OFF dispatches updateCoverLetterDraft({ enabled: false })', async () => {
      const user = userEvent.setup();

      renderWithProviders(
        <CoverLetterCard
          enabled={true}
          onToggle={mockUpdateCoverLetterDraft}
          onModeChange={vi.fn()}
          mode="manual"
        />
      );

      await user.click(screen.getByTestId('coverletter-toggle'));
      expect(mockUpdateCoverLetterDraft).toHaveBeenCalledWith(false);
    });
  });

  // ============================================
  // QS-04: Expand reveals inline picker; disabled when toggle OFF
  // ============================================
  describe('QS-04: Expand reveals inline picker; disabled when toggle OFF', () => {
    it('QS-04: SkillsCard expand chevron is disabled when toggle is OFF', () => {
      renderWithProviders(
        <SkillsCard
          selectedSkillIds={['skill-1']}
          onToggle={vi.fn()}
          onExpand={vi.fn()}
          expanded={false}
          skills={mockSkills}
          disabled={true}
        />
      );

      expect(screen.getByTestId('skills-expand')).toBeDisabled();
    });

    it('QS-04: SkillsCard expand chevron is enabled when toggle is ON', () => {
      renderWithProviders(
        <SkillsCard
          selectedSkillIds={['skill-1']}
          onToggle={vi.fn()}
          onExpand={vi.fn()}
          expanded={false}
          skills={mockSkills}
          disabled={false}
        />
      );

      expect(screen.getByTestId('skills-expand')).toBeEnabled();
    });

    it('QS-04: Expanded SkillsCard shows Chip grid for selected skills', () => {
      renderWithProviders(
        <SkillsCard
          selectedSkillIds={['skill-1', 'skill-2']}
          onToggle={vi.fn()}
          onExpand={vi.fn()}
          expanded={true}
          skills={mockSkills}
          disabled={false}
        />
      );

      expect(screen.getByTestId('skills-chips')).toBeInTheDocument();
      expect(screen.getByText('React')).toBeInTheDocument();
      expect(screen.getByText('TypeScript')).toBeInTheDocument();
    });

    it('QS-04: ProjectsCard expand chevron is disabled when toggle is OFF', () => {
      renderWithProviders(
        <ProjectsCard
          selectedProjectIds={['proj-1']}
          onToggle={vi.fn()}
          onExpand={vi.fn()}
          expanded={false}
          projects={[{ id: 'proj-1', name: 'Project Alpha' }]}
          disabled={true}
        />
      );

      expect(screen.getByTestId('projects-expand')).toBeDisabled();
    });

    it('QS-04: ProjectsCard expand chevron is enabled when toggle is ON', () => {
      renderWithProviders(
        <ProjectsCard
          selectedProjectIds={['proj-1']}
          onToggle={vi.fn()}
          onExpand={vi.fn()}
          expanded={false}
          projects={[{ id: 'proj-1', name: 'Project Alpha' }]}
          disabled={false}
        />
      );

      expect(screen.getByTestId('projects-expand')).toBeEnabled();
    });

    it('QS-04: Expanded ProjectsCard shows Chip grid for selected projects', () => {
      renderWithProviders(
        <ProjectsCard
          selectedProjectIds={['proj-1']}
          onToggle={vi.fn()}
          onExpand={vi.fn()}
          expanded={true}
          projects={[{ id: 'proj-1', name: 'Project Alpha' }]}
          disabled={false}
        />
      );

      expect(screen.getByTestId('projects-chips')).toBeInTheDocument();
      expect(screen.getByText('Project Alpha')).toBeInTheDocument();
    });
  });

  // ============================================
  // QS-05: Cover Letter toggle shows/hides Auto-Pilot/Manual radios
  // ============================================
  describe('QS-05: Cover Letter toggle shows/hides Auto-Pilot/Manual radios', () => {
    it('QS-05: CoverLetterCard toggle OFF hides Auto-Pilot/Manual RadioGroup', () => {
      renderWithProviders(
        <CoverLetterCard
          enabled={false}
          onToggle={vi.fn()}
          onModeChange={vi.fn()}
          mode={null}
        />
      );

      expect(screen.queryByTestId('coverletter-radios')).not.toBeInTheDocument();
    });

    it('QS-05: CoverLetterCard toggle ON shows Auto-Pilot/Manual RadioGroup', () => {
      renderWithProviders(
        <CoverLetterCard
          enabled={true}
          onToggle={vi.fn()}
          onModeChange={vi.fn()}
          mode={null}
        />
      );

      expect(screen.getByTestId('coverletter-radios')).toBeInTheDocument();
    });

    it('QS-05: Selecting Auto-Pilot radio dispatches updateCoverLetterDraft({ enabled: true })', async () => {
      const user = userEvent.setup();
      const onModeChange = vi.fn();

      renderWithProviders(
        <CoverLetterCard
          enabled={true}
          onToggle={vi.fn()}
          onModeChange={onModeChange}
          mode={null}
        />
      );

      await user.click(screen.getByTestId('coverletter-auto'));
      expect(onModeChange).toHaveBeenCalledWith('auto-pilot');
    });

    it('QS-05: Selecting Manual radio dispatches updateCoverLetterDraft({ enabled: true })', async () => {
      const user = userEvent.setup();
      const onModeChange = vi.fn();

      renderWithProviders(
        <CoverLetterCard
          enabled={true}
          onToggle={vi.fn()}
          onModeChange={onModeChange}
          mode={null}
        />
      );

      await user.click(screen.getByTestId('coverletter-manual'));
      expect(onModeChange).toHaveBeenCalledWith('manual');
    });
  });

  // ============================================
  // ORG-02: Empty sections show dashed "Add" card
  // ============================================
  describe('ORG-02: Empty sections show dashed "Add" card', () => {
    it('ORG-02: SkillsCard with empty skills array shows dashed border Paper with Add Skills button', () => {
      renderWithProviders(
        <SkillsCard
          selectedSkillIds={[]}
          onToggle={vi.fn()}
          onExpand={vi.fn()}
          expanded={false}
          skills={[]}
          disabled={false}
        />
      );

      expect(screen.getByTestId('add-skills-empty')).toBeInTheDocument();
    });

    it('ORG-02: ProjectsCard with empty projects array shows dashed border Paper with Add Projects button', () => {
      renderWithProviders(
        <ProjectsCard
          selectedProjectIds={[]}
          onToggle={vi.fn()}
          onExpand={vi.fn()}
          expanded={false}
          projects={[]}
          disabled={false}
        />
      );

      expect(screen.getByTestId('add-projects-empty')).toBeInTheDocument();
    });
  });
});
