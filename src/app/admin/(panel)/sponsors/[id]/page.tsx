import { notFound } from 'next/navigation';
import { fetchSponsor } from '@/lib/data';
import { deleteSponsor } from '../../../actions';
import { ConfirmDelete } from '../../../_components/form';
import { idParam } from '../../../_components/params';
import { BackLink, Card, PageHeader } from '../../../_components/ui';
import SponsorForm from '../SponsorForm';

export default async function EditSponsorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const sponsor = await fetchSponsor(await idParam(params));
  if (!sponsor) notFound();

  return (
    <>
      <BackLink href='/admin/sponsors'>All sponsors</BackLink>
      <PageHeader title={sponsor.name} />
      <div className='flex flex-col gap-6'>
        <Card>
          <SponsorForm sponsor={sponsor} />
        </Card>
        <ConfirmDelete
          label='Delete sponsor'
          action={deleteSponsor.bind(null, sponsor.id, sponsor.name)}
          warning={`Delete “${sponsor.name}” permanently? To just hide them this year, uncheck “Show on the site this year” instead.`}
        />
      </div>
    </>
  );
}
