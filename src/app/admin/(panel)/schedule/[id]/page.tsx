import { notFound } from 'next/navigation';
import { fetchPerformance } from '@/lib/data';
import { formatTime } from '@/lib/format';
import { deletePerformance } from '../../../actions';
import { ConfirmDelete } from '../../../_components/form';
import { idParam } from '../../../_components/params';
import { BackLink, Card, PageHeader } from '../../../_components/ui';
import SetForm from '../SetForm';

export default async function EditSetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const set = await fetchPerformance(await idParam(params));
  if (!set) notFound();

  return (
    <>
      <BackLink href='/admin/schedule'>Schedule</BackLink>
      <PageHeader title={`${set.band_name}, ${formatTime(set.start_time)}`} />
      <div className='flex flex-col gap-6'>
        <Card>
          <SetForm set={set} />
        </Card>
        <ConfirmDelete
          label='Remove set'
          action={deletePerformance.bind(null, set.id)}
          warning={`Remove ${set.band_name}’s ${formatTime(set.start_time)} set from the schedule? The band stays on your band list.`}
        />
      </div>
    </>
  );
}
