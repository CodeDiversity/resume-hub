/**
 * Format a date string (ISO format) to a readable format like "Mar 2026"
 * @param dateString - ISO date string (e.g., "2026-03-02T00:00:00.000Z")
 * @returns Formatted date string (e.g., "Mar 2026")
 */
export function formatDate(dateString: string | undefined | null): string {
  if (!dateString) return '';

  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;

    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
    });
  } catch {
    return dateString;
  }
}
