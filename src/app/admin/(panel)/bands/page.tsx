import { fetchBands } from '@/lib/data';
import { LinkButton, PageHeader } from '../../_components/ui';
import BandList from './BandList';

export default async function BandsPage() {
  const bands = await fetchBands();
  return (
    <>
      <PageHeader
        title='Bands'
        description='Every band you’ve added. Bands stay here from year to year; the ones on this year’s schedule appear on the public band list.'
        action={<LinkButton href='/admin/bands/new'>Add a band</LinkButton>}
      />
      <BandList bands={bands} />
    </>
  );
}
