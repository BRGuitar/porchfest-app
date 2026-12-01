import clsx from 'clsx';
import Image from 'next/image';
import Link from 'next/link';
import posterImg from '../../../public/2026_Poster.png';

const tileStyle =
  'flex h-fit flex-col rounded-xs border-4 lg:border-8 border-white p-2 text-white';
const linkTileStyle = clsx(
  tileStyle,
  'hover:border-white hover:bg-dark-blue hover:text-white hover:scale-105'
);

function TileLabel({ year, title }: { year: string; title: string }) {
  return (
    <>
      <div className='h-5 p-1 text-xl'>{year}</div>
      <div className='p-1 text-4xl lg:text-5xl'>{title}</div>
    </>
  );
}

function TileImage({ src, alt }: { src: string; alt: string }) {
  return (
    <Image
      className='rounded-xs border-2 border-white'
      alt={alt}
      src={src}
      height={200}
      width={200}
    />
  );
}

// Shown instead of last year's poster or map until this year's is added.
function ComingSoonTile({
  year,
  title,
  className,
}: {
  year: string;
  title: string;
  className?: string;
}) {
  return (
    <div className={clsx(tileStyle, className)}>
      <div className='flex h-[200px] w-[200px] items-center justify-center rounded-xs border-2 border-dashed border-white text-center text-3xl'>
        Coming soon
      </div>
      <TileLabel year={year} title={title} />
    </div>
  );
}

// The poster and map files are still in /public (uploads come later). They
// are only shown when settings mark them as this year's (see admin Festival).
export default function Banner({
  year,
  posterReady,
  mapReady,
}: {
  year: string;
  posterReady: boolean;
  mapReady: boolean;
}) {
  return (
    <div className='flex flex-col bg-base-orange'>
      <div className='flex flex-row justify-center px-8 py-16'>
        <Link href='/home/about' className={linkTileStyle}>
          <TileImage src='/freightstreet.jpeg' alt='Freight Street Band' />
          <TileLabel year={year} title='Band List' />
        </Link>
        {mapReady ? (
          <Link
            href='/home/map'
            className={clsx('ml-6 lg:ml-10 xl:ml-16', linkTileStyle)}
          >
            <TileImage
              src='/PorchfestMap_Small.png'
              alt={`${year} Porchfest map thumbnail`}
            />
            <TileLabel year={year} title='Porch Map' />
          </Link>
        ) : (
          <ComingSoonTile
            year={year}
            title='Porch Map'
            className='ml-6 lg:ml-10 xl:ml-16'
          />
        )}
        <Link
          href='/home/schedule'
          className={clsx('mx-6 lg:mx-10 xl:mx-16', linkTileStyle)}
        >
          <TileImage src='/lineup.png' alt='Porchfest crowd' />
          <TileLabel year={year} title='Schedule' />
        </Link>
        {posterReady ? (
          <Link href={posterImg.src} target='_blank' className={linkTileStyle}>
            <TileImage
              src='/2026_Poster_Preview.png'
              alt={`${year} Porchfest poster`}
            />
            <TileLabel year={year} title='Poster' />
          </Link>
        ) : (
          <ComingSoonTile year={year} title='Poster' />
        )}
      </div>
    </div>
  );
}
