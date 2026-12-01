import { BackLink, Card, PageHeader } from '../../../_components/ui';
import SetForm from '../SetForm';

export default function NewSetPage() {
  return (
    <>
      <BackLink href='/admin/schedule'>Schedule</BackLink>
      <PageHeader title='Add a set' />
      <Card>
        <SetForm />
      </Card>
    </>
  );
}
