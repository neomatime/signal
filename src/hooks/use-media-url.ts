import { useEffect, useState } from 'react';
import { loadMedia } from '@/lib/storage/media-db';

/** Resolve an IndexedDB media key (or a static URL) to a displayable URL. */
export function useMediaUrl(mediaKey: string | null | undefined, fallback: string | null = null) {
  const [url, setUrl] = useState<string | null>(mediaKey ? null : fallback);
  useEffect(() => {
    if (!mediaKey) {
      setUrl(fallback);
      return;
    }
    let objectUrl: string | null = null;
    let cancelled = false;
    void loadMedia(mediaKey).then((blob) => {
      if (cancelled) return;
      if (blob) {
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      } else setUrl(fallback);
    });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [mediaKey, fallback]);
  return url;
}
