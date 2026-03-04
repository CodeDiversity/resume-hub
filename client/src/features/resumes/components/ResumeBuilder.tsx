import BuildResumeWorkflow from '@/features/resumes/components/build-resume/BuildResumeWorkflow';
import type { Resume } from '@/services/resumes';

interface ResumeBuilderProps {
  resume?: Resume;
  initialJobId?: string;
  onSaved?: (resume: Resume) => void;
}

export default function ResumeBuilder({ resume, initialJobId, onSaved }: ResumeBuilderProps) {
  return <BuildResumeWorkflow resume={resume} initialJobId={initialJobId} onSaved={onSaved} />;
}
