import { openDB, type DBSchema } from 'idb';
import type { ContentItem } from '../types';
import type { StorageAdapter } from './adapter';

interface StudioDB extends DBSchema {
  items: { key: string; value: ContentItem };
  blobs: { key: string; value: Blob };
}

let db: ReturnType<typeof open> | undefined;
const open = () =>
  openDB<StudioDB>('motsamai-studio', 1, {
    upgrade(d) {
      d.createObjectStore('items', { keyPath: 'id' });
      d.createObjectStore('blobs');
    },
  });
export const studioDb = () => (db ??= open());

const urls = new Map<string, string>();

/** Keeps media on this device. Makes the whole upload-to-publish flow work with no backend. */
export const localAdapter: StorageAdapter = {
  id: 'local',
  name: 'This device',
  about: 'Stored in this browser only. Good for drafts and for trying the Studio.',
  unavailable: () => ('indexedDB' in window ? null : 'This browser has no local storage'),
  async upload({ file, uploadId, onProgress, signal }) {
    signal.throwIfAborted();
    await (await studioDb()).put('blobs', file, uploadId);
    onProgress(file.size);
    return { ref: `local:${uploadId}`, type: file.type };
  },
  async resolve(ref) {
    const key = ref.replace('local:', '');
    const known = urls.get(key);
    if (known) return known;
    const blob = await (await studioDb()).get('blobs', key);
    if (!blob) throw new Error('This file is not on this device');
    const url = URL.createObjectURL(blob);
    urls.set(key, url);
    return url;
  },
  async remove(ref) {
    const key = ref.replace('local:', '');
    const url = urls.get(key);
    if (url) URL.revokeObjectURL(url);
    urls.delete(key);
    await (await studioDb()).delete('blobs', key);
  },
};
