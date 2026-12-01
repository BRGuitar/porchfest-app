'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { login, type LoginState } from './actions';

export default function LoginPage() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    login,
    {}
  );

  return (
    <div className='flex justify-center p-6 font-sans'>
      <form
        action={formAction}
        className='flex w-full max-w-sm flex-col gap-3 rounded-lg bg-white p-6 text-black'
      >
        <h1 className='text-xl font-semibold text-dark-blue'>Admin login</h1>
        <label className='flex flex-col gap-1 text-sm'>
          Password
          <input
            className='rounded border border-gray-300 p-2 text-base'
            type='password'
            name='password'
            autoComplete='current-password'
            autoFocus
            required
          />
        </label>
        {state.error && (
          <p role='alert' className='text-sm text-red-700'>
            {state.error}
          </p>
        )}
        <button
          type='submit'
          disabled={pending}
          className='rounded bg-dark-blue py-2 text-white hover:bg-base-orange disabled:opacity-60'
        >
          {pending ? 'Checking…' : 'Log in'}
        </button>
        <Link href='/home' className='text-center text-sm text-dark-blue'>
          Back to the main site
        </Link>
      </form>
    </div>
  );
}
