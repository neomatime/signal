import { Skeleton } from '@/components/ui/primitives';
import { PageContainer } from './page';

export function PageFallback() {
  return (
    <PageContainer>
      <div role="status" aria-label="Loading page">
        <Skeleton className="h-14 w-72" />
        <Skeleton className="mt-3 h-5 w-96 max-w-full" />
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-64 lg:col-span-2" />
          <Skeleton className="h-64" />
        </div>
      </div>
    </PageContainer>
  );
}
