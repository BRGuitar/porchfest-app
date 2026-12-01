import { fetchPorches } from '@/lib/data';
import {
  Badge,
  EmptyState,
  LinkButton,
  List,
  ListRow,
  PageHeader,
} from '../../_components/ui';

export default async function PorchesPage() {
  const porches = await fetchPorches();
  return (
    <>
      <PageHeader
        title='Porches'
        description='The places bands play. Add each porch once, then pick it from a list when building the schedule.'
        action={<LinkButton href='/admin/porches/new'>Add a porch</LinkButton>}
      />
      {porches.length === 0 ? (
        <EmptyState>No porches yet. Add your first one above.</EmptyState>
      ) : (
        <List>
          {porches.map((porch) => (
            <ListRow key={porch.id} href={`/admin/porches/${porch.id}`}>
              <p className='font-medium'>
                {porch.address}
                {porch.note && (
                  <span className='font-normal text-gray-600'>
                    {' '}
                    ({porch.note})
                  </span>
                )}
              </p>
              <p className='mt-1'>
                {porch.set_count > 0 ? (
                  <Badge tone='green'>
                    {porch.set_count} set{porch.set_count === 1 ? '' : 's'} this
                    year
                  </Badge>
                ) : (
                  <Badge>No sets this year</Badge>
                )}
              </p>
            </ListRow>
          ))}
        </List>
      )}
    </>
  );
}
