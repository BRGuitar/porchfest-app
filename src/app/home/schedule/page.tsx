import ScheduleRows from '../../ui/Schedule';
import { fetchSchedule, fetchSettings } from '@/lib/data';
import { festivalYear, formatFestivalDay } from '@/lib/format';
import '../../globals.css';

// Served from cache; refreshed on every admin edit (see lib/data.ts) and at
// most 60s after any other database change.
export const revalidate = 60;

export default async function Schedule() {
  const [schedule, settings] = await Promise.all([
    fetchSchedule(),
    fetchSettings(),
  ]);
  return (
    <>
      <main className='flex flex-col items-center'>
        <div
          id='home-banner'
          className='flex h-72 w-full flex-row justify-center bg-white'
        >
          <div className='flex h-full w-full flex-col items-center justify-center bg-white opacity-85'>
            <h1 className='text-center text-8xl text-dark-blue'>
              {festivalYear(settings.festival_date)} Lineup
            </h1>
            <h1 className='text-center text-4xl text-dark-blue'>
              {formatFestivalDay(settings.festival_date)}
            </h1>
          </div>
        </div>
        <div className='m-2 w-5/6 rounded-3xl'>
          <div className='flex flex-col items-center text-6xl'>
            {schedule.length === 0 ? (
              <p className='py-16 text-center text-4xl text-dark-blue'>
                The lineup will be announced soon. Check back later!
              </p>
            ) : (
              <table className='w-full table-fixed border-separate border-spacing-x-0 border-spacing-y-8 rounded-t-xl bg-white/90 px-4 pb-4'>
                <tbody>
                  <tr className='text-xl text-black'>
                    <td className='p-1'>Set Start Time</td>
                    <td className='w-3/4 p-1 text-center'>Band & Location</td>
                    <td className='p-1 text-right'>Set End Time</td>
                  </tr>
                  <ScheduleRows schedule={schedule} />
                </tbody>
              </table>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
