'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
  isPasswordConfigured,
  passwordMatches,
} from '@/lib/session';

export type LoginState = { error?: string };

export async function login(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  if (!isPasswordConfigured()) {
    return {
      error: 'Admin login is not set up yet (ADMIN_PASSWORD is missing).',
    };
  }

  const attempt = formData.get('password')?.toString() ?? '';
  if (!passwordMatches(attempt)) {
    // Small delay to slow down password guessing.
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return { error: 'Incorrect password.' };
  }

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  redirect('/admin');
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  redirect('/admin/login');
}
