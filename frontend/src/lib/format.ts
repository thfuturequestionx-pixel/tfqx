/** "20 November 2026" for a YYYY-MM-DD (or ISO) date, read as UTC so it never shifts a day. */
export function formatDate(iso: string): string {
  return new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
