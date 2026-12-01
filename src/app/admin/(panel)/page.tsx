import Link from 'next/link';
import {
  fetchBands,
  fetchPorches,
  fetchSchedule,
  fetchSettings,
  fetchSponsors,
} from '@/lib/data';
import { festivalYear, formatFestivalDay, isCurrentYear } from '@/lib/format';
import { findScheduleConflicts, todayInBowlingGreen } from '@/lib/schedule';
import { Badge, Card, PageHeader } from '../_components/ui';

function daysBetween(fromIso: string, toIso: string) {
  return Math.round(
    (Date.parse(`${toIso}T00:00:00Z`) - Date.parse(`${fromIso}T00:00:00Z`)) /
      86_400_000
  );
}

function ChecklistItem({
  done,
  title,
  detail,
  href,
  linkLabel,
}: {
  done: boolean;
  title: string;
  detail: React.ReactNode;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <li className='flex items-start gap-3 py-3'>
      <span
        aria-hidden
        className={
          'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-bold ' +
          (done ? 'bg-green-600 text-white' : 'border-2 border-gray-300')
        }
      >
        {done ? '✓' : ''}
      </span>
      <div className='min-w-0 flex-1'>
        <p className='font-medium'>
          {title}
          <span className='sr-only'>{done ? ' (done)' : ' (to do)'}</span>
        </p>
        <p className='text-sm text-gray-600'>{detail}</p>
      </div>
      {href && (
        <Link
          href={href}
          className='shrink-0 text-sm font-medium text-base-blue hover:underline'
        >
          {linkLabel}
        </Link>
      )}
    </li>
  );
}

export default async function Dashboard() {
  const [settings, schedule, bands, porches, sponsors] = await Promise.all([
    fetchSettings(),
    fetchSchedule(),
    fetchBands(),
    fetchPorches(),
    fetchSponsors(),
  ]);

  const today = todayInBowlingGreen();
  const days = daysBetween(today, settings.festival_date);
  const year = festivalYear(settings.festival_date);
  const conflicts = findScheduleConflicts(schedule);
  const activeSponsors = sponsors.filter((s) => s.active).length;
  const lineupBands = bands.filter((b) => b.set_count > 0).length;
  const posterReady = isCurrentYear(
    settings.poster_year,
    settings.festival_date
  );
  const mapReady = isCurrentYear(settings.map_year, settings.festival_date);

  const when =
    days > 1
      ? `${days} days away`
      : days === 1
        ? 'tomorrow'
        : days === 0
          ? 'today!'
          : `was ${-days} days ago`;

  return (
    <>
      <PageHeader
        title={`Porchfest ${year}`}
        description={
          <>
            {formatFestivalDay(settings.festival_date)}, {year}{' '}
            <Badge tone={days >= 0 ? 'green' : 'orange'}>{when}</Badge>
          </>
        }
      />

      <Card title={days >= 0 ? `Getting ready for ${year}` : 'Checklist'}>
        <ul className='divide-y divide-gray-100'>
          <ChecklistItem
            done={days >= 0}
            title='Set the festival date'
            detail={
              days >= 0
                ? `Set to ${formatFestivalDay(settings.festival_date)}, ${year}.`
                : 'The date is in the past. Start a new year when you’re ready to plan the next festival.'
            }
            href='/admin/festival'
            linkLabel={days >= 0 ? 'Edit' : 'Start new year'}
          />
          <ChecklistItem
            done={porches.length > 0}
            title='List the porches'
            detail={`${porches.length} porch${porches.length === 1 ? '' : 'es'} on the list.`}
            href='/admin/porches'
            linkLabel='Porches'
          />
          <ChecklistItem
            done={lineupBands > 0}
            title='Add this year’s bands'
            detail={`${bands.length} bands saved, ${lineupBands} on this year’s schedule.`}
            href='/admin/bands'
            linkLabel='Bands'
          />
          <ChecklistItem
            done={schedule.length > 0 && conflicts.length === 0}
            title='Build the schedule'
            detail={
              schedule.length === 0
                ? 'No sets scheduled yet.'
                : conflicts.length > 0
                  ? `${schedule.length} sets. ${conflicts.length} possible problem${conflicts.length === 1 ? '' : 's'} to check.`
                  : `${schedule.length} sets, no overlaps.`
            }
            href='/admin/schedule'
            linkLabel='Schedule'
          />
          <ChecklistItem
            done={activeSponsors > 0}
            title='Update the sponsors'
            detail={`${activeSponsors} sponsor${activeSponsors === 1 ? '' : 's'} showing on the site.`}
            href='/admin/sponsors'
            linkLabel='Sponsors'
          />
          <ChecklistItem
            done={posterReady && mapReady}
            title='Poster and map'
            detail={
              posterReady && mapReady
                ? `The ${year} poster and map are on the site.`
                : `Showing “Coming soon” for the ${[!posterReady && 'poster', !mapReady && 'map'].filter(Boolean).join(' and ')}. Send the new files to the site maintainer, then mark them as added on the Festival page.`
            }
            href='/admin/festival'
            linkLabel='Festival'
          />
        </ul>
      </Card>
    </>
  );
}
