import { fetchSponsors } from '@/lib/data';
import { SPONSOR_TIERS } from '@/lib/definitions';
import {
  Badge,
  EmptyState,
  LinkButton,
  List,
  ListRow,
  PageHeader,
} from '../../_components/ui';

export default async function SponsorsPage() {
  const sponsors = await fetchSponsors();
  return (
    <>
      <PageHeader
        title='Sponsors'
        description='Sponsors marked “Showing” appear at the bottom of every page, grouped by level. Each new year, uncheck anyone who isn’t returning instead of deleting them.'
        action={
          <LinkButton href='/admin/sponsors/new'>Add a sponsor</LinkButton>
        }
      />
      {sponsors.length === 0 ? (
        <EmptyState>No sponsors yet. Add your first one above.</EmptyState>
      ) : (
        <div className='flex flex-col gap-6'>
          {SPONSOR_TIERS.map((tier) => {
            const inTier = sponsors.filter((s) => s.tier === tier);
            if (inTier.length === 0) return null;
            return (
              <section key={tier}>
                <h2 className='mb-2 font-semibold text-gray-700 capitalize'>
                  {tier}
                </h2>
                <List>
                  {inTier.map((s) => (
                    <ListRow key={s.id} href={`/admin/sponsors/${s.id}`}>
                      <p className='flex flex-wrap items-center gap-2'>
                        <span className='font-medium'>{s.name}</span>
                        {s.active ? (
                          <Badge tone='green'>Showing</Badge>
                        ) : (
                          <Badge>Hidden</Badge>
                        )}
                        {tier !== 'silver' && !s.logo_url && (
                          <Badge tone='orange'>No logo (shown as text)</Badge>
                        )}
                      </p>
                    </ListRow>
                  ))}
                </List>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
