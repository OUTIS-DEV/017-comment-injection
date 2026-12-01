const formatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
});

/** "3 May, 08:12" in UTC, the desk's working time zone. */
export function formatTime(iso: string): string {
  return formatter.format(new Date(iso));
}
