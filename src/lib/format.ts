// Display helpers. Inputs are plain strings from the database
// ('2026-05-30', '13:30:00'), so results never depend on the server timezone.

function parseDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function festivalYear(isoDate: string): string {
  return isoDate.slice(0, 4);
}

// True when the poster or map on the site is for the current festival year.
export function isCurrentYear(
  fileYear: number | null,
  festivalDate: string
): boolean {
  return fileYear !== null && String(fileYear) === festivalYear(festivalDate);
}

function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

// "Saturday, May 30th"
export function formatFestivalDay(isoDate: string): string {
  const date = parseDate(isoDate);
  const weekday = date.toLocaleDateString('en-US', {
    weekday: 'long',
    timeZone: 'UTC',
  });
  const month = date.toLocaleDateString('en-US', {
    month: 'long',
    timeZone: 'UTC',
  });
  return `${weekday}, ${month} ${ordinal(date.getUTCDate())}`;
}

// "MAY 30, 2026"
export function formatFestivalDateShort(isoDate: string): string {
  return parseDate(isoDate)
    .toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    })
    .toUpperCase();
}

// '13:30:00' -> { time: '1:30', period: 'PM' }
export function timeParts(time: string): { time: string; period: 'AM' | 'PM' } {
  const [h, m] = time.split(':').map(Number);
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return {
    time: `${hour12}:${String(m).padStart(2, '0')}`,
    period: h < 12 ? 'AM' : 'PM',
  };
}

// '13:30:00' -> '1:30 PM'
export function formatTime(time: string): string {
  const { time: t, period } = timeParts(time);
  return `${t} ${period}`;
}

// '13:30:00' -> '13:30' (value for <input type="time">)
export function toTimeInputValue(time: string): string {
  return time.slice(0, 5);
}

// "The Illegal Smiles!" -> "the-illegal-smiles"
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function porchLabel(p: { address: string; note: string }): string {
  return p.note ? `${p.address} (${p.note})` : p.address;
}
