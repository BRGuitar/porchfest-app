import { BackLink, Card, PageHeader } from '../../../_components/ui';
import PorchForm from '../PorchForm';

export default function NewPorchPage() {
  return (
    <>
      <BackLink href='/admin/porches'>All porches</BackLink>
      <PageHeader title='Add a porch' />
      <Card>
        <PorchForm />
      </Card>
    </>
  );
}
