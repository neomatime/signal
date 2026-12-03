import { clear, createStore, del, get, set } from 'idb-keyval';
import { uid } from '@/lib/utils';

/** Uploaded media lives in IndexedDB; records keep only the key. */
const mediaStore = typeof indexedDB !== 'undefined' ? createStore('signal-media', 'files') : undefined;

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
export const ACCEPTED_MEDIA = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml', 'video/mp4', 'video/webm', 'application/pdf'];

export async function saveMedia(file: Blob): Promise<string> {
  if (!mediaStore) throw new Error('Browser storage is unavailable.');
  const key = uid('media');
  await set(key, file, mediaStore);
  return key;
}

export async function loadMedia(key: string): Promise<Blob | undefined> {
  if (!mediaStore) return undefined;
  return get<Blob>(key, mediaStore);
}

export async function deleteMedia(key: string) {
  if (!mediaStore) return;
  await del(key, mediaStore);
}

export async function clearMedia() {
  if (!mediaStore) return;
  await clear(mediaStore);
}

export function validateUpload(file: File): string | null {
  if (!ACCEPTED_MEDIA.includes(file.type)) return 'Unsupported file type. Use PNG, JPG, WebP, GIF, SVG, MP4, WebM or PDF.';
  if (file.size > MAX_UPLOAD_BYTES) return 'File is larger than 8 MB.';
  return null;
}
