import ImageContainer from '@/app/ui/ImageContainer';
import { Montserrat, Bebas_Neue } from 'next/font/google';
import Link from 'next/link';
import { fetchBandBySlug, fetchBands } from '@/lib/data';

// Served from cache; refreshed on every admin edit (see lib/data.ts) and at
// most 60s after any other database change.
export const revalidate = 60;

// Pre-build every band page; bands added later are built on first visit.
export async function generateStaticParams() {
  const bands = await fetchBands();
  return bands.map((b) => ({ band: b.pagelink }));
}

const montserrat = Montserrat({ weight: '500', subsets: ['latin'] });
const bebas = Bebas_Neue({ weight: '400', subsets: ['latin'] });

export default async function BandDetails({
  params,
}: {
  params: Promise<{ band: string }>;
}) {
  const { band } = await params;
  const bandData = await fetchBandBySlug(band);

  if (bandData) {
    return (
      <main className='flex w-full flex-col items-center'>
        <div
          id='home-banner'
          className='flex h-64 w-full flex-row justify-center bg-white'
        >
          <div className='flex h-full w-full flex-col items-center justify-center bg-white opacity-85'>
            <h1 className='text-center text-8xl text-dark-blue'>
              {bandData.name}
            </h1>
          </div>
        </div>

        <div className='flex w-1/2 flex-col items-center p-12'>
          <ImageContainer
            imgLink={bandData.imglink}
            altDesc={bandData.name + ' band photo'}
          />
          <div
            className={
              montserrat.className +
              ' m-2 flex flex-col text-center text-xl text-dark-blue'
            }
          >
            <span className='py-1'>{bandData.bio1}</span>
            {bandData.website_url && (
              <a
                href={bandData.website_url}
                target='_blank'
                rel='noopener noreferrer'
                className='py-1 underline hover:text-base-orange'
              >
                Visit {bandData.name}&rsquo;s website
              </a>
            )}
          </div>
          <Link
            href='/home/about'
            className='mt-6 rounded-md bg-dark-blue p-2 px-6 text-lg text-white hover:bg-base-orange'
          >
            RETURN TO BAND LIST
          </Link>
        </div>
      </main>
    );
  } else {
    return (
      <main className={montserrat.className + ' w-3/4 pt-12'}>
        <Link href='/home/about' className='pl-6 text-sm text-dark-blue'>
          RETURN TO BAND LIST
        </Link>
        <div className='mx-2 max-h-[590px] overflow-auto rounded-3xl bg-neutral-100 pb-4'>
          <div
            className={
              bebas.className +
              ' mx-4 mt-4 mb-2 flex flex-col items-start rounded-t-2xl bg-base-orange p-2 text-4xl'
            }
          >
            <h4 className='w-full text-center text-white'>Band Not Found</h4>
          </div>
          <div className='mx-4 flex flex-col items-center justify-around rounded-b-xl bg-dark-blue'>
            <div className='m-2 flex w-5/6 flex-col text-center text-base text-white'>
              <span className='py-1'>
                Please Return to Band List and select another Band.
              </span>
            </div>
          </div>
        </div>
      </main>
    );
  }
}
