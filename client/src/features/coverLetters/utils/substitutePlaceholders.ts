import type { CoverLetterContent } from '@/features/coverLetters/types/coverLetter';
import type { PersonalizationValues } from '@/features/coverLetters/types/personalization';

/**
 * Substitutes {{company}}, {{jobTitle}}, {{hiringManager}} placeholders
 * in all blocks of a CoverLetterContent object.
 *
 * Fallback rules (per D-03 and PER-03):
 * - company blank/missing  -> leave raw {{company}} in output
 * - jobTitle blank/missing -> leave raw {{jobTitle}} in output
 * - hiringManager blank    -> substitute with "Hiring Manager"
 *
 * @param content - CoverLetterContent with structured blocks (salutation, opening, body[], closing, signature)
 * @param values  - PersonalizationValues from Application -> Job relation
 * @returns New CoverLetterContent with all placeholders substituted (original unchanged)
 */
export function substitutePlaceholders(
  content: CoverLetterContent,
  values: PersonalizationValues,
): CoverLetterContent {
  return {
    salutation: replaceInString(content.salutation, values),
    opening: replaceInString(content.opening, values),
    body: content.body.map((b) => replaceInString(b, values)),
    closing: replaceInString(content.closing, values),
    signature: replaceInString(content.signature, values),
  };
}

function replaceInString(text: string, values: PersonalizationValues): string {
  let result = text;

  // {{company}} - blank/missing shows raw placeholder
  result = result.replace(/\{\{company\}\}/g, values.company || '{{company}}');

  // {{jobTitle}} - blank/missing shows raw placeholder
  result = result.replace(/\{\{jobTitle\}\}/g, values.jobTitle || '{{jobTitle}}');

  // {{hiringManager}} - blank/missing falls back to "Hiring Manager" (PER-03)
  const hm = values.hiringManager?.trim();
  result = result.replace(/\{\{hiringManager\}\}/g, hm || 'Hiring Manager');

  return result;
}
