import type { Performance } from './definitions';
import { formatTime, porchLabel } from './format';

// Human-readable warnings about likely schedule mistakes:
// - two sets at the same porch that overlap in time
// - one band booked at overlapping times
// Sets that merely touch (one ends at 2:00, the next starts at 2:00) are fine.
export function findScheduleConflicts(schedule: Performance[]): string[] {
  const warnings: string[] = [];
  const range = (p: Performance) =>
    `${formatTime(p.start_time)}–${formatTime(p.end_time)}`;

  for (let i = 0; i < schedule.length; i++) {
    for (let j = i + 1; j < schedule.length; j++) {
      const a = schedule[i];
      const b = schedule[j];
      const overlap = a.start_time < b.end_time && b.start_time < a.end_time;
      if (!overlap) continue;

      if (a.porch_id === b.porch_id) {
        const porch = porchLabel({
          address: a.porch_address,
          note: a.porch_note,
        });
        warnings.push(
          `${a.band_name} (${range(a)}) and ${b.band_name} (${range(b)}) overlap at ${porch}.`
        );
      }
      if (a.band_id === b.band_id) {
        warnings.push(
          `${a.band_name} is booked at overlapping times (${range(a)} and ${range(b)}).`
        );
      }
    }
  }
  return warnings;
}

// Today's date in Bowling Green as YYYY-MM-DD.
export function todayInBowlingGreen(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/New_York',
  }).format(new Date());
}
