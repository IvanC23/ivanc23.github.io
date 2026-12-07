// Small formatting helpers shared by the section components.

/**
 * Formats a content date for display: "2024-09" -> "Sep 2024", "2021" -> "2021".
 * Month names follow the page locale, so a future second language needs no change here.
 */
export function formatDate(value: string, locale = 'en'): string {
  const [year, month] = value.split('-');
  if (!month) return year;
  return new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(Number(year), Number(month) - 1, 1)),
  );
}
