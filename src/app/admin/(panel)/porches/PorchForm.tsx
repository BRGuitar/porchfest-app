import type { Porch } from '@/lib/definitions';
import { savePorch } from '../../actions';
import { AdminForm, TextField } from '../../_components/form';

// Shared by "Add a porch" and "Edit porch".
export default function PorchForm({ porch }: { porch?: Porch }) {
  return (
    <AdminForm
      action={savePorch.bind(null, porch?.id ?? null)}
      submitLabel={porch ? 'Save changes' : 'Add porch'}
    >
      <TextField
        name='address'
        label='Address'
        required
        defaultValue={porch?.address}
        placeholder='250 Eberly Ave'
      />
      <TextField
        name='note'
        label='Note (optional)'
        defaultValue={porch?.note}
        placeholder='back patio'
        hint='Shown in parentheses after the address, e.g. “223 Gorrell Ave (back patio)”.'
      />
    </AdminForm>
  );
}
