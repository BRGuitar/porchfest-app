import '../globals.css';
import Image from 'next/image';
import NavBar from '@/app/ui/NavBar';
import Link from 'next/link';
import SponsorTiles from '../ui/SponsorTiles';
import { fetchSettings } from '@/lib/data';
import { formatFestivalDateShort } from '@/lib/format';

// Public pages are cached and refreshed on every admin edit (see lib/data.ts),
// and at most 60s after any other database change.
export const revalidate = 60;

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await fetchSettings();
  return (
    <div className='flex flex-col'>
      <NavBar dateLabel={formatFestivalDateShort(settings.festival_date)} />
      <div className='flex h-fit flex-col'>
        <div>
          <div className=''>
            <div className='flex h-1 bg-base-orange'></div>
            <div className='flex h-1 bg-white'></div>
            <div className='flex justify-center *:w-full *:min-w-0'>
              {children}
            </div>
            <SponsorTiles />
            <div className='flex min-h-28 flex-col items-center justify-center bg-white p-6 text-lg text-dark-blue'>
              <Link
                href={settings.facebook_url}
                target='_blank'
                className='flex flex-col items-center hover:opacity-80'
              >
                <Image
                  className='mt-4 mb-2 bg-white'
                  alt='Facebook Logo'
                  src='/facebook.jpeg'
                  height={60}
                  width={60}
                ></Image>
                <h5 className='pb-6 text-2xl lg:text-3xl'>
                  Follow us on Facebook for the Latest Porchfest news!
                </h5>
              </Link>
              {settings.contact_email && (
                <>
                  <div className='h-5'>Questions?</div>
                  <div className='h-5'>{settings.contact_email}</div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
