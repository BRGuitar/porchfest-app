import mapImg from '../../../../public/PorchfestMap.png';
import Image from 'next/image';
import Link from 'next/link';
import '../../globals.css';
import { fetchSettings } from '@/lib/data';
import { festivalYear, isCurrentYear } from '@/lib/format';

export default async function Map() {
  const settings = await fetchSettings();
  const year = festivalYear(settings.festival_date);
  const mapReady = isCurrentYear(settings.map_year, settings.festival_date);
  return (
    <main className='w-full'>
      <div className='flex flex-col items-center'>
        <div
          id='home-banner'
          className='flex h-72 w-full flex-row justify-center bg-white'
        >
          <div className='flex h-full w-full flex-col items-center justify-center bg-white opacity-85'>
            <h1 className='text-center text-8xl text-dark-blue'>
              {year} Official Map
            </h1>
            <h1 className='text-center text-2xl text-dark-blue'>
              (Eberly Avenue and the surrounding area)
            </h1>
          </div>
        </div>
        {mapReady ? (
          <div className='m-8 w-3/4 rounded-3xl border-4 border-dark-blue bg-white'>
            <Link href={mapImg.src} target='_blank'>
              <Image
                src={mapImg}
                className='m-auto rounded-2xl px-4 py-2'
                quality={100}
                alt={`${year} Porchfest map`}
              />
            </Link>
          </div>
        ) : (
          <p className='py-16 text-center text-4xl text-dark-blue'>
            The {year} map will be posted soon. Check back later!
          </p>
        )}
      </div>
    </main>
  );
}
