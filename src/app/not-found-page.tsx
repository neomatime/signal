import { Link } from 'react-router';
import { PageContainer, PageHeader } from '@/components/layout/page';
import { Button } from '@/components/ui/button';

export default function NotFoundPage() {
  return (
    <PageContainer>
      <PageHeader title="Page not found." description="That address doesn’t lead anywhere in SIGNAL. It may have been moved or deleted." />
      <Button asChild>
        <Link to="/overview">Go to Overview</Link>
      </Button>
    </PageContainer>
  );
}
