import { BackLink, Card, PageHeader } from '../../../_components/ui';
import SponsorForm from '../SponsorForm';

export default function NewSponsorPage() {
  return (
    <>
      <BackLink href='/admin/sponsors'>All sponsors</BackLink>
      <PageHeader title='Add a sponsor' />
      <Card>
        <SponsorForm />
      </Card>
    </>
  );
}
