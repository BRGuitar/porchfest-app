// Applies SQL files in db/migrations/ in name order, each in one transaction,
// and records them in the schema_migrations table.
//
//   npm run db:migrate                                  # list pending (read-only)
//   npm run db:migrate -- --apply --host=<endpoint-id>  # apply pending
//
// Uses DATABASE_URL (from .env.local, unless already set in the environment).
// --host must name the target endpoint (e.g. ep-cool-name-123456) so a
// migration can't be run against the wrong database by accident.

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { Client, neonConfig } from '@neondatabase/serverless';

neonConfig.webSocketConstructor = WebSocket; // built into Node >= 22

const MIGRATIONS_DIR = path.join(import.meta.dirname, '..', 'db', 'migrations');

const args = process.argv.slice(2);
const apply = args.includes('--apply');
const hostArg = args
  .find((a) => a.startsWith('--host='))
  ?.slice('--host='.length);

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL is not set.');
  process.exit(1);
}
// Endpoint id without the "-pooler" suffix, e.g. "ep-cool-name-123456".
const endpoint = new URL(url).hostname.split('.')[0].replace(/-pooler$/, '');
console.log(`Target database endpoint: ${endpoint}`);

const files = (await readdir(MIGRATIONS_DIR))
  .filter((f) => f.endsWith('.sql'))
  .sort();

const client = new Client(url);
await client.connect();

try {
  const { rows: tableRows } = await client.query(
    "SELECT to_regclass('public.schema_migrations') IS NOT NULL AS exists"
  );
  const applied = new Set();
  if (tableRows[0].exists) {
    const { rows } = await client.query('SELECT name FROM schema_migrations');
    rows.forEach((r) => applied.add(r.name));
  }

  const pending = files.filter((f) => !applied.has(f));
  console.log(
    `Applied: ${applied.size}. Pending: ${pending.length ? pending.join(', ') : 'none'}`
  );

  if (!apply || pending.length === 0) {
    if (pending.length)
      console.log('Dry run. Re-run with --apply --host=<endpoint> to apply.');
    process.exit(0);
  }
  if (hostArg !== endpoint) {
    console.error(
      `Refusing to apply: --host=${hostArg ?? '(missing)'} does not match ${endpoint}.`
    );
    process.exit(1);
  }

  await client.query(
    'CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())'
  );

  for (const name of pending) {
    const sqlText = await readFile(path.join(MIGRATIONS_DIR, name), 'utf8');
    process.stdout.write(`Applying ${name}... `);
    try {
      await client.query('BEGIN');
      await client.query(sqlText);
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [
        name,
      ]);
      await client.query('COMMIT');
      console.log('done');
    } catch (err) {
      await client.query('ROLLBACK');
      console.log('FAILED (rolled back)');
      console.error(err.message);
      process.exit(1);
    }
  }
} finally {
  await client.end();
}
