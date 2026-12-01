import Image from 'next/image';
import Link from 'next/link';
import { Lilita_One } from 'next/font/google';
import clsx from 'clsx';
import { fetchSponsors } from '@/lib/data';
import type { Sponsor, SponsorTier } from '@/lib/definitions';

const lilita = Lilita_One({ weight: '400', subsets: ['latin'] });

// Per-tier display: heading size and logo height.
const TIERS: { tier: SponsorTier; heading: string; logoHeight: string }[] = [
  { tier: 'diamond', heading: 'mt-6 mb-4 text-3xl', logoHeight: 'h-36' },
  { tier: 'platinum', heading: 'mt-6 mb-2 text-2xl', logoHeight: 'h-28' },
  { tier: 'gold', heading: 'mt-4 mb-2 text-xl', logoHeight: 'h-16' },
  { tier: 'silver', heading: 'mt-6 mb-1 text-lg', logoHeight: 'h-12' },
];

function SponsorLink({
  sponsor,
  className,
  children,
}: {
  sponsor: Sponsor;
  className: string;
  children: React.ReactNode;
}) {
  if (!sponsor.website_url)
    return <span className={className}>{children}</span>;
  const internal = sponsor.website_url.startsWith('/');
  return (
    <Link
      href={sponsor.website_url}
      target={internal ? undefined : '_blank'}
      className={className}
    >
      {children}
    </Link>
  );
}

function SponsorItem({
  sponsor,
  logoHeight,
}: {
  sponsor: Sponsor;
  logoHeight: string;
}) {
  if (!sponsor.logo_url) {
    return (
      <SponsorLink
        sponsor={sponsor}
        className='mx-2 my-1 text-center text-xl text-white hover:text-base-orange'
      >
        {sponsor.name}
      </SponsorLink>
    );
  }
  return (
    <SponsorLink
      sponsor={sponsor}
      className={clsx(
        'm-2 flex items-center rounded-md hover:scale-105',
        logoHeight,
        sponsor.logo_on_white && 'bg-white p-1.5'
      )}
    >
      <Image
        src={sponsor.logo_url}
        alt={`${sponsor.name} logo`}
        width={400}
        height={200}
        sizes='200px'
        className='h-full w-auto rounded-md'
      />
    </SponsorLink>
  );
}

// Sponsor section shown at the bottom of every public page. Sponsors are
// managed in the admin; only active ones are shown.
export default async function SponsorTiles() {
  const sponsors = await fetchSponsors({ activeOnly: true });
  if (sponsors.length === 0) return null;

  return (
    <div className='flex flex-col items-center bg-dark-blue px-4 py-8'>
      <h5 className='w-11/12 rounded-xs border-4 border-white bg-base-orange p-1 pt-2 text-center text-4xl text-white'>
        Thank you, Sponsors!
      </h5>
      {TIERS.map(({ tier, heading, logoHeight }) => {
        const inTier = sponsors.filter((s) => s.tier === tier);
        if (inTier.length === 0) return null;
        return (
          <section key={tier} className='flex flex-col items-center'>
            <h6
              className={clsx(
                lilita.className,
                'w-fit px-2 text-center text-white uppercase',
                heading
              )}
            >
              {tier}
            </h6>
            <div className='flex flex-row flex-wrap items-center justify-center'>
              {inTier.map((sponsor) => (
                <SponsorItem
                  key={sponsor.id}
                  sponsor={sponsor}
                  logoHeight={logoHeight}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
