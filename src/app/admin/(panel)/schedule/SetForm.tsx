import Link from 'next/link';
import { fetchBands, fetchPorches } from '@/lib/data';
import type { Performance } from '@/lib/definitions';
import { porchLabel, toTimeInputValue } from '@/lib/format';
import { savePerformance } from '../../actions';
import { AdminForm, Select, TextField } from '../../_components/form';

// Shared by "Add a set" and "Edit set".
export default async function SetForm({ set }: { set?: Performance }) {
  const [bands, porches] = await Promise.all([fetchBands(), fetchPorches()]);

  return (
    <AdminForm
      action={savePerformance.bind(null, set?.id ?? null)}
      submitLabel={set ? 'Save changes' : 'Add set'}
    >
      <Select
        name='band_id'
        label='Band'
        placeholder='Choose a band…'
        defaultValue={set ? String(set.band_id) : ''}
        options={bands.map((b) => ({ value: String(b.id), label: b.name }))}
        hint={
          <>
            Not listed?{' '}
            <Link href='/admin/bands/new' className='text-base-blue underline'>
              Add a new band
            </Link>{' '}
            first.
          </>
        }
      />
      <Select
        name='porch_id'
        label='Porch'
        placeholder='Choose a porch…'
        defaultValue={set ? String(set.porch_id) : ''}
        options={porches.map((p) => ({
          value: String(p.id),
          label: porchLabel(p),
        }))}
        hint={
          <>
            Not listed?{' '}
            <Link
              href='/admin/porches/new'
              className='text-base-blue underline'
            >
              Add a new porch
            </Link>{' '}
            first.
          </>
        }
      />
      <div className='grid gap-5 sm:grid-cols-2'>
        <TextField
          name='start_time'
          label='Start time'
          type='time'
          required
          defaultValue={set ? toTimeInputValue(set.start_time) : ''}
        />
        <TextField
          name='end_time'
          label='End time'
          type='time'
          required
          defaultValue={set ? toTimeInputValue(set.end_time) : ''}
        />
      </div>
    </AdminForm>
  );
}
