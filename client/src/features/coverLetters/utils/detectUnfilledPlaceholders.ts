import type { CoverLetterContent } from '@/features/coverLetters/types/coverLetter';

/**
 * Scans a CoverLetterContent object for unfilled {{company}} and {{jobTitle}} placeholders.
 *
 * This utility checks the ALREADY SUBSTITUTED output from substitutePlaceholders().
 * Since substitutePlaceholders leaves raw {{placeholder}} in the output when values
 * are blank, we detect these unfilled patterns by searching for the raw placeholder text.
 *
 * Note: {{hiringManager}} is NOT checked here because substitutePlaceholders always
 * substitutes it with "Hiring Manager" as a fallback (never leaves raw placeholder).
 *
 * @param content - CoverLetterContent that has already been through substitutePlaceholders
 * @returns string[] - array of unfilled field names, e.g. ['company'] or ['jobTitle'] or ['company', 'jobTitle']
 */
export function detectUnfilledPlaceholders(content: CoverLetterContent): string[] {
  const unfilled: string[] = [];

  // Join all text blocks to scan for raw placeholders
  const allText = [
    content.salutation,
    content.opening,
    ...content.body,
    content.closing,
    content.signature,
  ].join(' ');

  if (allText.includes('{{company}}')) {
    unfilled.push('company');
  }

  if (allText.includes('{{jobTitle}}')) {
    unfilled.push('jobTitle');
  }

  return unfilled;
}
