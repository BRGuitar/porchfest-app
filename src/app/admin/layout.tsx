import type { Viewport } from 'next';

// Admin pages always read live data (public pages are cached).
export const dynamic = 'force-dynamic';

// The public site forces a 780px-wide viewport; the admin is responsive.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className='admin-root min-h-screen bg-gray-50 font-sans text-gray-900'>
      {children}
    </div>
  );
}
