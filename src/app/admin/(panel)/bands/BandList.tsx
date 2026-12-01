'use client';

import { useState } from 'react';
import type { BandWithSetCount } from '@/lib/definitions';
import { Badge, EmptyState, List, ListRow } from '../../_components/ui';

export default function BandList({ bands }: { bands: BandWithSetCount[] }) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const shown = q
    ? bands.filter((b) => b.name.toLowerCase().includes(q))
    : bands;

  if (bands.length === 0) {
    return <EmptyState>No bands yet. Add your first one above.</EmptyState>;
  }

  return (
    <div className='flex flex-col gap-4'>
      <input
        type='search'
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder='Search bands…'
        aria-label='Search bands'
        className='w-full max-w-sm rounded-md border border-gray-300 bg-white px-3 py-2'
      />
      {shown.length === 0 ? (
        <EmptyState>No bands match “{query}”.</EmptyState>
      ) : (
        <List>
          {shown.map((band) => (
            <ListRow key={band.id} href={`/admin/bands/${band.id}`}>
              <p className='truncate font-medium'>{band.name}</p>
              <p className='mt-1 flex flex-wrap gap-2'>
                {band.set_count > 0 ? (
                  <Badge tone='green'>
                    Playing this year ({band.set_count} set
                    {band.set_count === 1 ? '' : 's'})
                  </Badge>
                ) : (
                  <Badge>Not on this year’s schedule</Badge>
                )}
                {!band.imglink && <Badge tone='orange'>No photo</Badge>}
                {!band.bio1 && <Badge tone='orange'>No bio</Badge>}
              </p>
            </ListRow>
          ))}
        </List>
      )}
    </div>
  );
}
