import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fetchBand } from '@/lib/data';
import { deleteBand } from '../../../actions';
import { ConfirmDelete } from '../../../_components/form';
import { BackLink, Card, PageHeader } from '../../../_components/ui';
import { idParam } from '../../../_components/params';
import BandForm from '../BandForm';

export default async function EditBandPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const band = await fetchBand(await idParam(params));
  if (!band) notFound();

  return (
    <>
      <BackLink href='/admin/bands'>All bands</BackLink>
      <PageHeader
        title={band.name}
        action={
          <Link
            href={`/home/about/${band.pagelink}`}
            target='_blank'
            className='text-sm font-medium text-base-blue hover:underline'
          >
            View public page ↗
          </Link>
        }
      />
      <div className='flex flex-col gap-6'>
        <Card>
          <BandForm band={band} />
        </Card>
        <ConfirmDelete
          label='Delete band'
          action={deleteBand.bind(null, band.id, band.name)}
          warning={
            band.set_count > 0
              ? `Delete “${band.name}”? This also removes their ${band.set_count} set${band.set_count === 1 ? '' : 's'} from the schedule. This can’t be undone.`
              : `Delete “${band.name}”? This can’t be undone.`
          }
        />
      </div>
    </>
  );
}
