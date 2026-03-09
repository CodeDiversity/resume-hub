// Interview type enum - matches server InterviewType enum
export enum InterviewType {
  PHONE = 'PHONE',
  VIDEO = 'VIDEO',
  ONSITE = 'ONSITE',
  TECHNICAL = 'TECHNICAL',
  BEHAVIORAL = 'BEHAVIORAL',
  PANEL = 'PANEL',
}

// Interview outcome - PENDING maps to null on server
export type InterviewOutcome = 'PENDING' | 'PASSED' | 'FAILED' | 'WITHDRAWN';

// Interview interface
export interface Interview {
  id: string;
  applicationId: string;
  roundNumber: number;
  type: InterviewType;
  interviewer: string;
  interviewerEmail?: string;
  scheduledDate: string;
  outcome: InterviewOutcome | null; // null from server maps to 'PENDING'
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// DTO for creating an interview
export interface CreateInterviewDto {
  type: InterviewType;
  interviewer: string;
  interviewerEmail?: string;
  scheduledDate: string;
  notes?: string;
}

// DTO for updating an interview - all fields optional
export interface UpdateInterviewDto {
  type?: InterviewType;
  interviewer?: string;
  interviewerEmail?: string;
  scheduledDate?: string;
  outcome?: InterviewOutcome;
  notes?: string;
}

// Helper functions to map between frontend and server representation
export const mapOutcomeFromServer = (outcome: string | null): InterviewOutcome => {
  // Server returns null for PENDING, map to 'PENDING'
  return outcome ?? 'PENDING';
};

export const mapOutcomeToServer = (outcome: InterviewOutcome): string | undefined => {
  // On write, PENDING maps to undefined/null
  return outcome === 'PENDING' ? undefined : outcome;
};
