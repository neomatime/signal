import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import { Wordmark } from '@/components/shared/brand';
import { Button } from '@/components/ui/button';

export function RouteError() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error) ? `${error.status} — ${error.statusText}` : error instanceof Error ? error.message : 'Unexpected error';
  return (
    <div className="page-gutter flex min-h-dvh flex-col items-start justify-center gap-6 bg-bg">
      <Wordmark className="h-5" />
      <h1 className="type-display">Something went wrong.</h1>
      <p className="type-lede max-w-xl">{message}</p>
      <div className="flex gap-3">
        <Button asChild>
          <Link to="/overview">Back to Overview</Link>
        </Button>
        <Button variant="secondary" onClick={() => window.location.reload()}>
          Reload
        </Button>
      </div>
    </div>
  );
}
