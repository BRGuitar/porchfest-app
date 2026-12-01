import { Suspense } from 'react';
import Link from 'next/link';
import { logout } from '../login/actions';
import { AdminNav, Flash } from '../_components/chrome';

// Header + navigation for every admin page except /admin/login.
// Access is enforced by src/proxy.ts (pages) and lib/auth.ts (data writes).
export default function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <header className='bg-dark-blue text-white'>
        <div className='mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 pt-3'>
          <Link href='/admin' className='text-lg font-semibold'>
            Porchfest Admin
          </Link>
          <div className='flex items-center gap-4 text-sm'>
            <Link
              href='/home'
              target='_blank'
              className='text-white/85 hover:text-white hover:underline'
            >
              View site ↗
            </Link>
            <form action={logout}>
              <button
                type='submit'
                className='text-white/85 hover:text-white hover:underline'
              >
                Log out
              </button>
            </form>
          </div>
        </div>
        <div className='mx-auto max-w-5xl px-4 pt-3'>
          <AdminNav />
        </div>
      </header>
      <main className='mx-auto max-w-5xl px-4 py-6 sm:py-8'>
        <Suspense>
          <Flash />
        </Suspense>
        {children}
      </main>
    </>
  );
}
