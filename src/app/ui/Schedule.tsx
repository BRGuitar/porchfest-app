import Link from 'next/link';
import { Lilita_One } from 'next/font/google';
import type { Performance } from '@/lib/definitions';
import { porchLabel, timeParts } from '@/lib/format';

const lilita = Lilita_One({ weight: '400', subsets: ['latin'] });

function TimeCell({ time, align }: { time: string; align: 'left' | 'right' }) {
  const { time: t, period } = timeParts(time);
  return (
    <td
      className={
        'border-b-4 border-black bg-white px-3 text-base text-dark-blue ' +
        (align === 'right' ? 'text-right' : '')
      }
    >
      <div className='text-4xl'>
        <div className='h-7'>{t}</div>
        <div className='text-lg'>{period}</div>
      </div>
    </td>
  );
}

// Rows for the public schedule table (see home/schedule/page.tsx).
export default function ScheduleRows({
  schedule,
}: {
  schedule: Performance[];
}) {
  return schedule.map((item) => (
    <tr className={lilita.className} key={item.id}>
      <TimeCell time={item.start_time} align='left' />
      <td className='w-3/4 bg-white px-4 py-2 text-center text-4xl text-base-orange lg:text-5xl'>
        <div className='flex flex-col text-dark-blue'>
          <Link
            className='hover:opacity-80'
            href={'/home/about/' + item.band_pagelink}
          >
            {item.band_name}
          </Link>
          <div className='text-lg text-black'>
            {porchLabel({ address: item.porch_address, note: item.porch_note })}
          </div>
        </div>
      </td>
      <TimeCell time={item.end_time} align='right' />
    </tr>
  ));
}
