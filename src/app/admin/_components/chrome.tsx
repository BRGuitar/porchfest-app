'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import clsx from 'clsx';

const NAV = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/festival', label: 'Festival' },
  { href: '/admin/schedule', label: 'Schedule' },
  { href: '/admin/bands', label: 'Bands' },
  { href: '/admin/porches', label: 'Porches' },
  { href: '/admin/sponsors', label: 'Sponsors' },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className='flex flex-wrap gap-1 pb-2'>
      {NAV.map(({ href, label }) => {
        const active =
          href === '/admin' ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={clsx(
              'rounded-md px-3 py-1.5 font-medium',
              active
                ? 'bg-white text-dark-blue'
                : 'text-white/85 hover:bg-white/10 hover:text-white'
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

// Green confirmation banner. Actions redirect with ?saved=<message>.
export function Flash() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const message = params.get('saved');
  if (!message) return null;

  return (
    <div
      role='status'
      className='mb-6 flex items-center justify-between gap-4 rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-green-900'
    >
      <span>✓ {message}</span>
      <button
        type='button'
        onClick={() => router.replace(pathname, { scroll: false })}
        className='text-sm text-green-800 hover:underline'
        aria-label='Dismiss'
      >
        Dismiss
      </button>
    </div>
  );
}
