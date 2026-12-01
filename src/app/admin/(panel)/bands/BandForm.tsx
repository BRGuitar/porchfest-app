import Image from 'next/image';
import type { Band } from '@/lib/definitions';
import { saveBand } from '../../actions';
import { AdminForm, TextArea, TextField } from '../../_components/form';

// Shared by "Add a band" and "Edit band".
export default function BandForm({ band }: { band?: Band }) {
  return (
    <AdminForm
      action={saveBand.bind(null, band?.id ?? null)}
      submitLabel={band ? 'Save changes' : 'Add band'}
    >
      <TextField
        name='name'
        label='Band name'
        required
        defaultValue={band?.name}
      />
      <TextArea
        name='bio1'
        label='Bio'
        rows={5}
        defaultValue={band?.bio1}
        hint='A sentence or two about the band, shown on their page.'
      />
      <div className='flex flex-col gap-3'>
        <TextField
          name='imglink'
          label='Photo'
          defaultValue={band?.imglink}
          placeholder='/bands/name.png'
          hint='Photo uploads are coming soon. For now, send new photos to the site maintainer, who will tell you the path to enter here.'
        />
        {band?.imglink && (
          <Image
            src={band.imglink}
            alt={`Current photo of ${band.name}`}
            width={320}
            height={240}
            sizes='320px'
            className='h-40 w-auto self-start rounded-md border border-gray-200'
          />
        )}
      </div>
      <TextField
        name='website_url'
        label='Website or social media link (optional)'
        type='url'
        defaultValue={band?.website_url}
        placeholder='https://'
      />
    </AdminForm>
  );
}
