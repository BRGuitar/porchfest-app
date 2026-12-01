import '../globals.css';
import PhotoGrid from '../ui/PhotoGrid';
import Banner from '../ui/Banner';
import { fetchSettings } from '@/lib/data';
import { festivalYear, isCurrentYear } from '@/lib/format';

export default async function Home() {
  const settings = await fetchSettings();
  const { festival_date } = settings;
  return (
    <div className='w-full'>
      <div
        id='home-banner'
        className='flex h-80 w-full flex-row justify-center bg-white'
      >
        <div className='flex h-full w-full flex-col items-center justify-center bg-white opacity-85'>
          <h1 className='text-center text-8xl text-dark-blue'>
            Live Music Festival
          </h1>
          <h1 className='text-center text-4xl text-dark-blue'>
            Bowling Green, OHIO
          </h1>
        </div>
      </div>
      <PhotoGrid />
      <Banner
        year={festivalYear(festival_date)}
        posterReady={isCurrentYear(settings.poster_year, festival_date)}
        mapReady={isCurrentYear(settings.map_year, festival_date)}
      />
    </div>
  );
}
