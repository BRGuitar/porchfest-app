import { BackLink, Card, PageHeader } from '../../../_components/ui';
import BandForm from '../BandForm';

export default function NewBandPage() {
  return (
    <>
      <BackLink href='/admin/bands'>All bands</BackLink>
      <PageHeader title='Add a band' />
      <Card>
        <BandForm />
      </Card>
    </>
  );
}
