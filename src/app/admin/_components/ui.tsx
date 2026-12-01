import Link from 'next/link';
import clsx from 'clsx';

// Small presentational pieces shared by the admin pages.

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className='mb-6 flex flex-wrap items-start justify-between gap-4'>
      <div>
        <h1 className='text-2xl font-semibold text-dark-blue'>{title}</h1>
        {description && (
          <p className='mt-1 max-w-2xl text-gray-600'>{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

export function Card({
  title,
  children,
  className,
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={clsx(
        'rounded-lg border border-gray-200 bg-white p-4 shadow-xs sm:p-6',
        className
      )}
    >
      {title && (
        <h2 className='mb-4 text-lg font-semibold text-dark-blue'>{title}</h2>
      )}
      {children}
    </section>
  );
}

export const buttonStyles = {
  primary:
    'inline-flex items-center justify-center rounded-md bg-dark-blue px-4 py-2 font-medium text-white hover:bg-base-blue disabled:opacity-60',
  secondary:
    'inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 font-medium text-gray-800 hover:bg-gray-100',
  danger:
    'inline-flex items-center justify-center rounded-md bg-red-700 px-4 py-2 font-medium text-white hover:bg-red-800 disabled:opacity-60',
};

export function LinkButton({
  href,
  children,
  variant = 'primary',
}: {
  href: string;
  children: React.ReactNode;
  variant?: keyof typeof buttonStyles;
}) {
  return (
    <Link href={href} className={buttonStyles[variant]}>
      {children}
    </Link>
  );
}

export function Badge({
  children,
  tone = 'gray',
}: {
  children: React.ReactNode;
  tone?: 'gray' | 'green' | 'orange';
}) {
  return (
    <span
      className={clsx(
        'inline-block rounded-full px-2 py-0.5 text-xs font-medium',
        tone === 'gray' && 'bg-gray-100 text-gray-700',
        tone === 'green' && 'bg-green-100 text-green-800',
        tone === 'orange' && 'bg-orange-100 text-orange-800'
      )}
    >
      {children}
    </span>
  );
}

export function Warning({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role='alert'
      className='mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900'
    >
      <p className='font-semibold'>{title}</p>
      <div className='mt-1 text-sm'>{children}</div>
    </div>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <p className='rounded-lg border border-dashed border-gray-300 bg-white p-6 text-center text-gray-600'>
      {children}
    </p>
  );
}

// A list row: main content on the left, an Edit link on the right.
export function ListRow({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        className='flex items-center justify-between gap-4 px-4 py-3 hover:bg-gray-50'
      >
        <div className='min-w-0 flex-1'>{children}</div>
        <span className='shrink-0 text-sm font-medium text-base-blue'>
          Edit
        </span>
      </Link>
    </li>
  );
}

export function List({ children }: { children: React.ReactNode }) {
  return (
    <ul className='divide-y divide-gray-200 overflow-hidden rounded-lg border border-gray-200 bg-white'>
      {children}
    </ul>
  );
}

export function BackLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className='mb-2 inline-block text-sm text-base-blue hover:underline'
    >
      ← {children}
    </Link>
  );
}
