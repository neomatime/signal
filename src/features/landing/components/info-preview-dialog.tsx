import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';

export interface PreviewContent {
  title: string;
  body: string;
  points?: string[];
  /** App route to open after the demonstration sign-in. */
  route?: string;
}

/** Brief informational preview for navigation items — the prototype has no separate marketing pages. */
export function InfoPreviewDialog({ preview, onOpenChange, onExplore, onDemo }: { preview: PreviewContent | null; onOpenChange: (open: boolean) => void; onExplore: (route?: string) => void; onDemo: () => void }) {
  return (
    <Dialog
      open={!!preview}
      onOpenChange={onOpenChange}
      title={preview?.title ?? ''}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onDemo}>Book a Demo</Button>
          <Button onClick={() => onExplore(preview?.route)}>
            {preview?.route ? 'Explore in the demo' : 'Get Started'} <ArrowRight className="size-4" />
          </Button>
        </>
      }
    >
      {preview && (
        <div className="space-y-4">
          <p className="leading-relaxed text-fg">{preview.body}</p>
          {preview.points && (
            <ul className="space-y-2">
              {preview.points.map((p) => (
                <li key={p} className="flex gap-3 text-sm text-fg-muted">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                  {p}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </Dialog>
  );
}
