import { notFound } from 'next/navigation';
import { fetchPorch } from '@/lib/data';
import { porchLabel } from '@/lib/format';
import { deletePorch } from '../../../actions';
import { ConfirmDelete } from '../../../_components/form';
import { idParam } from '../../../_components/params';
import { BackLink, Card, PageHeader } from '../../../_components/ui';
import PorchForm from '../PorchForm';

export default async function EditPorchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const porch = await fetchPorch(await idParam(params));
  if (!porch) notFound();
  const label = porchLabel(porch);

  return (
    <>
      <BackLink href='/admin/porches'>All porches</BackLink>
      <PageHeader title={label} />
      <div className='flex flex-col gap-6'>
        <Card>
          <PorchForm porch={porch} />
        </Card>
        <ConfirmDelete
          label='Delete porch'
          action={deletePorch.bind(null, porch.id, label)}
          warning={
            porch.set_count > 0
              ? `Delete “${label}”? This also removes the ${porch.set_count} set${porch.set_count === 1 ? '' : 's'} scheduled there. This can’t be undone.`
              : `Delete “${label}”? This can’t be undone.`
          }
        />
      </div>
    </>
  );
}
