import { Montserrat } from 'next/font/google';
import Link from 'next/link';
import { logout } from './login/actions';

const montserrat = Montserrat({ weight: '500', subsets: ['latin'] });

const buttonStyle =
  'm-2 rounded-lg bg-white px-2 py-1 text-black hover:bg-black hover:text-white';

// Access is enforced by src/proxy.ts (pages) and lib/auth.ts (data writes).
export default function Admin() {
  return (
    <div className={montserrat.className + ' flex flex-col p-6 text-white'}>
      <span>ACTIONS</span>
      <div className='flex flex-row flex-wrap items-center'>
        <Link href='/admin/schedule' className={buttonStyle}>
          Edit Schedule
        </Link>
        <Link href='/admin/bands' className={buttonStyle}>
          Edit Band List
        </Link>
        <Link href='/home' className={buttonStyle}>
          Return to Main Site
        </Link>
        <form action={logout}>
          <button type='submit' className={buttonStyle}>
            Log out
          </button>
        </form>
      </div>
    </div>
  );
}
