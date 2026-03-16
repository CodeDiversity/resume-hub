import { render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import ContactHeaderStep from '@/features/resumes/components/build-resume/steps/ContactHeaderStep';
import type { ResumeBuilderHeader } from '@/features/resumes/components/build-resume/types';

const HEADER_FIELD_LABELS = [
  /full name/i,
  /professional title/i,
  /email/i,
  /phone/i,
  /linkedin/i,
  /website/i,
  /location/i,
] as const;

interface TestHarnessProps {
  isProfileLoading?: boolean;
}

function TestHarness({ isProfileLoading = false }: TestHarnessProps) {
  const [header, setHeader] = useState<ResumeBuilderHeader>({});

  return (
    <ContactHeaderStep
      header={header}
      onHeaderChange={(update) => {
        setHeader((previous) => ({ ...previous, ...update }));
      }}
      isProfileLoading={isProfileLoading}
    />
  );
}

function renderContactHeaderStep(isProfileLoading = false) {
  return render(<TestHarness isProfileLoading={isProfileLoading} />);
}

describe('ContactHeaderStep loading state', () => {
  it('shows skeleton loaders when isProfileLoading is true - HEADAP-06', () => {
    const { container } = renderContactHeaderStep(true);

    // Check for skeleton elements (MUI Skeleton renders as div with MuiSkeleton-root class)
    const skeletons = container.querySelectorAll('.MuiSkeleton-root');
    expect(skeletons.length).toBeGreaterThan(0);

    // Form fields should NOT be visible when loading
    HEADER_FIELD_LABELS.forEach((label) => {
      expect(screen.queryByLabelText(label)).not.toBeInTheDocument();
    });
  });

  it('shows form fields when isProfileLoading is false', () => {
    renderContactHeaderStep(false);

    // All form fields should be visible
    HEADER_FIELD_LABELS.forEach((label) => {
      expect(screen.getByLabelText(label)).toBeInTheDocument();
    });

    // No skeleton loaders should be present
    const skeletons = document.querySelectorAll('.MuiSkeleton-root');
    expect(skeletons.length).toBe(0);
  });
});
