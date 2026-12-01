import { notFound } from 'next/navigation';

// Reads a numeric [id] route param, showing the 404 page for anything else
// (e.g. /admin/bands/abc) instead of sending a bad value to the database.
export async function idParam(
  params: Promise<{ id: string }>
): Promise<number> {
  const { id } = await params;
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) notFound();
  return n;
}
