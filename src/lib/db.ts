import 'server-only';
import { neon } from '@neondatabase/serverless';

// Which database to use:
// - Vercel preview deployments use PREVIEW_DATABASE_URL when it's set (the
//   Neon "dev" sandbox branch). VERCEL_ENV is 'preview' only on previews, so
//   production can never pick this up.
// - Otherwise DATABASE_URL (set by Vercel's Neon integration, and pointed at
//   the dev branch in .env.local), falling back to POSTGRES_URL from the old
//   Vercel Postgres setup.
const connectionString =
  (process.env.VERCEL_ENV === 'preview' && process.env.PREVIEW_DATABASE_URL) ||
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL;

if (!connectionString) {
  throw new Error(
    'Missing database connection string: set DATABASE_URL or POSTGRES_URL.'
  );
}

export const sql = neon(connectionString);
