import Link from 'next/link';
import {
  fetchBands,
  fetchPorches,
  fetchSchedule,
  fetchSettings,
} from '@/lib/data';
import {
  festivalYear,
  formatFestivalDay,
  formatTime,
  porchLabel,
} from '@/lib/format';
import { findScheduleConflicts } from '@/lib/schedule';
import {
  EmptyState,
  LinkButton,
  List,
  ListRow,
  PageHeader,
  Warning,
} from '../../_components/ui';

export default async function SchedulePage() {
  const [schedule, settings, bands, porches] = await Promise.all([
    fetchSchedule(),
    fetchSettings(),
    fetchBands(),
    fetchPorches(),
  ]);
  const conflicts = findScheduleConflicts(schedule);
  const canAdd = bands.length > 0 && porches.length > 0;

  return (
    <>
      <PageHeader
        title='Schedule'
        description={`${formatFestivalDay(settings.festival_date)}, ${festivalYear(settings.festival_date)}. ${schedule.length} set${schedule.length === 1 ? '' : 's'}.`}
        action={
          canAdd && (
            <LinkButton href='/admin/schedule/new'>Add a set</LinkButton>
          )
        }
      />

      {conflicts.length > 0 && (
        <Warning title='Please double-check these'>
          <ul className='list-disc pl-5'>
            {conflicts.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </Warning>
      )}

      {!canAdd ? (
        <EmptyState>
          Before building the schedule, add at least one{' '}
          <Link href='/admin/bands/new' className='text-base-blue underline'>
            band
          </Link>{' '}
          and one{' '}
          <Link href='/admin/porches/new' className='text-base-blue underline'>
            porch
          </Link>
          .
        </EmptyState>
      ) : schedule.length === 0 ? (
        <EmptyState>The schedule is empty. Add the first set above.</EmptyState>
      ) : (
        <List>
          {schedule.map((set) => (
            <ListRow key={set.id} href={`/admin/schedule/${set.id}`}>
              <div className='flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4'>
                <span className='shrink-0 font-medium whitespace-nowrap text-dark-blue tabular-nums sm:w-52'>
                  {formatTime(set.start_time)} – {formatTime(set.end_time)}
                </span>
                <span className='min-w-0'>
                  <span className='font-medium'>{set.band_name}</span>
                  <span className='block text-sm text-gray-600'>
                    {porchLabel({
                      address: set.porch_address,
                      note: set.porch_note,
                    })}
                  </span>
                </span>
              </div>
            </ListRow>
          ))}
        </List>
      )}
    </>
  );
}
