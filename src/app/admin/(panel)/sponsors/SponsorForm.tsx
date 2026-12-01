import Image from 'next/image';
import clsx from 'clsx';
import { SPONSOR_TIERS, type Sponsor } from '@/lib/definitions';
import { saveSponsor } from '../../actions';
import { AdminForm, Checkbox, Select, TextField } from '../../_components/form';

// Shared by "Add a sponsor" and "Edit sponsor".
export default function SponsorForm({ sponsor }: { sponsor?: Sponsor }) {
  return (
    <AdminForm
      action={saveSponsor.bind(null, sponsor?.id ?? null)}
      submitLabel={sponsor ? 'Save changes' : 'Add sponsor'}
    >
      <TextField
        name='name'
        label='Sponsor name'
        required
        defaultValue={sponsor?.name}
      />
      <Select
        name='tier'
        label='Sponsorship level'
        defaultValue={sponsor?.tier ?? 'silver'}
        options={SPONSOR_TIERS.map((t) => ({
          value: t,
          label: t[0].toUpperCase() + t.slice(1),
        }))}
        hint='Silver sponsors are usually listed by name only.'
      />
      <Checkbox
        name='active'
        label='Show on the site this year'
        defaultChecked={sponsor?.active ?? true}
      />
      <TextField
        name='website_url'
        label='Website link (optional)'
        defaultValue={sponsor?.website_url}
        placeholder='https://'
        hint='Clicking the logo or name opens this page.'
      />
      <div className='flex flex-col gap-3'>
        <TextField
          name='logo_url'
          label='Logo (optional)'
          defaultValue={sponsor?.logo_url}
          placeholder='/Sponsors/name.png'
          hint='Logo uploads are coming soon. For now, send new logos to the site maintainer, who will tell you the path to enter here. Leave blank to show the name as text.'
        />
        {sponsor?.logo_url && (
          <div
            className={clsx(
              'self-start rounded-md p-3',
              sponsor.logo_on_white
                ? 'bg-white ring-1 ring-gray-200'
                : 'bg-dark-blue'
            )}
          >
            <Image
              src={sponsor.logo_url}
              alt={`Current logo for ${sponsor.name}`}
              width={300}
              height={150}
              sizes='300px'
              className='h-20 w-auto'
            />
          </div>
        )}
      </div>
      <Checkbox
        name='logo_on_white'
        label='Show the logo on a white background'
        defaultChecked={sponsor?.logo_on_white ?? true}
        hint='Turn this off for logos with white lettering that are meant for dark backgrounds. The preview above shows how it currently looks.'
      />
    </AdminForm>
  );
}
