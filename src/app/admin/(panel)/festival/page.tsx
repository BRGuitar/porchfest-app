import { fetchSchedule, fetchSettings } from '@/lib/data';
import { savePosterAndMap, saveSettings, startNewYear } from '../../actions';
import { AdminForm, Checkbox, TextField } from '../../_components/form';
import { Badge, Card, PageHeader } from '../../_components/ui';
import { festivalYear, isCurrentYear } from '@/lib/format';

export default async function FestivalPage() {
  const [settings, schedule] = await Promise.all([
    fetchSettings(),
    fetchSchedule(),
  ]);

  const year = festivalYear(settings.festival_date);
  const posterReady = isCurrentYear(
    settings.poster_year,
    settings.festival_date
  );
  const mapReady = isCurrentYear(settings.map_year, settings.festival_date);

  return (
    <>
      <PageHeader
        title='Festival details'
        description='The date and links shown across the public site.'
      />

      <div className='flex flex-col gap-8'>
        <Card>
          <AdminForm action={saveSettings} submitLabel='Save festival details'>
            <TextField
              name='festival_date'
              label='Festival date'
              type='date'
              required
              defaultValue={settings.festival_date}
              hint='The year on the site (“2026 Lineup”, etc.) comes from this date.'
            />
            <TextField
              name='contact_name'
              label='Contact name'
              defaultValue={settings.contact_name}
              hint='Shown on the More Info page: “please email Brian Young at …”. Leave blank to say “please email us at …”.'
            />
            <TextField
              name='contact_email'
              label='Contact email'
              type='email'
              defaultValue={settings.contact_email}
              hint='Shown at the bottom of every page and on the More Info page.'
            />
            <TextField
              name='facebook_url'
              label='Facebook page link'
              type='url'
              defaultValue={settings.facebook_url}
            />
            <TextField
              name='band_application_url'
              label='Band application form link'
              type='url'
              defaultValue={settings.band_application_url}
              hint='Leave blank to hide the Band Application section on the More Info page (for example, once the lineup is full).'
            />
          </AdminForm>
        </Card>

        <Card title='Poster and map'>
          <div className='mb-5 flex flex-col gap-3 text-gray-700'>
            <p>
              The poster and map pictures are added to the site by the site
              maintainer for now (uploading them here is coming soon). Until
              this year’s versions are added, the site shows “Coming soon”
              instead of last year’s.
            </p>
            <ul className='flex flex-col gap-1'>
              <li>
                Poster:{' '}
                {posterReady ? (
                  <Badge tone='green'>Showing the {year} poster</Badge>
                ) : (
                  <Badge tone='orange'>Showing “Coming soon”</Badge>
                )}
              </li>
              <li>
                Map:{' '}
                {mapReady ? (
                  <Badge tone='green'>Showing the {year} map</Badge>
                ) : (
                  <Badge tone='orange'>Showing “Coming soon”</Badge>
                )}
              </li>
            </ul>
          </div>
          <AdminForm action={savePosterAndMap} submitLabel='Save'>
            <Checkbox
              name='poster_ready'
              label={`The ${year} poster has been added to the site`}
              defaultChecked={posterReady}
            />
            <Checkbox
              name='map_ready'
              label={`The ${year} map has been added to the site`}
              defaultChecked={mapReady}
            />
          </AdminForm>
        </Card>

        <Card title='Start a new year'>
          <div className='mb-5 flex flex-col gap-2 text-gray-700'>
            <p>
              Use this once a year when you start planning the next festival. It
              will:
            </p>
            <ul className='list-disc pl-6'>
              <li>set the new festival date,</li>
              <li>
                show “Coming soon” for the poster and map until the new ones are
                added, and
              </li>
              <li>
                <strong>
                  remove all {schedule.length} set
                  {schedule.length === 1 ? '' : 's'} from the schedule
                </strong>
                .
              </li>
            </ul>
            <p>
              Bands, porches and sponsors are kept, so you can reuse them.
              Afterwards, check the sponsors list and uncheck anyone who isn’t
              returning.
            </p>
          </div>
          <AdminForm action={startNewYear} submitLabel='Start the new year'>
            <TextField
              name='new_festival_date'
              label='New festival date'
              type='date'
              required
            />
            <Checkbox
              name='confirm'
              label={`I understand this removes all ${schedule.length} sets from the schedule.`}
            />
          </AdminForm>
        </Card>
      </div>
    </>
  );
}
