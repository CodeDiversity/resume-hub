/**
 * Input values for cover letter placeholder substitution.
 * Populated from Application -> Job relation by calling code (Phase 125/126).
 *
 * Per D-05: company and jobTitle come from Job model; hiringManager is on Application.
 * Per D-07: Job.title maps to jobTitle field (caller handles the mapping).
 */
export interface PersonalizationValues {
  company: string;
  jobTitle: string;
  /** Hiring manager name. Falls back to "Hiring Manager" if blank per PER-03. */
  hiringManager: string;
}
