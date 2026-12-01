import Link from 'next/link';
import { fetchLineupBands, fetchSettings } from '@/lib/data';
import { festivalYear } from '@/lib/format';

// Served from cache; refreshed on every admin edit (see lib/data.ts) and at
// most 60s after any other database change.
export const revalidate = 60;

export default async function About() {
  const [bands, settings] = await Promise.all([
    fetchLineupBands(),
    fetchSettings(),
  ]);

  return (
    <main className=''>
      <div className='flex flex-col items-center'>
        <div
          id='home-banner'
          className='flex h-72 w-full flex-row justify-center bg-white'
        >
          <div className='flex h-full w-full flex-col items-center justify-center bg-white opacity-85'>
            <h1 className='text-center text-8xl text-dark-blue'>
              {festivalYear(settings.festival_date)} Band List
            </h1>
            <h1 className='text-center text-xl text-dark-blue'>
              (Click on a Band for more info)
            </h1>
          </div>
        </div>
        <div className='w-3/4 rounded-3xl p-2'>
          <div className='flex flex-row flex-wrap justify-center rounded-2xl py-6 text-xl'>
            {bands.length === 0 && (
              <p className='py-16 text-center text-4xl text-dark-blue'>
                The band list will be announced soon. Check back later!
              </p>
            )}
            {bands.map((band) => (
              <Link
                key={band.id}
                className='m-2 flex w-fit flex-col justify-center rounded-xl border border-white bg-dark-blue p-4 px-6 text-center text-white hover:bg-base-orange hover:text-white'
                href={'/home/about/' + band.pagelink}
              >
                {band.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
