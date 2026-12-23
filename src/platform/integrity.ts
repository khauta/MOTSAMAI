import type { IntegrityRecord } from './types';

export const CHUNK_SIZE = 4 * 1024 * 1024;

const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

export const sha256 = async (data: BufferSource) => hex(await crypto.subtle.digest('SHA-256', data));

/**
 * Fingerprints a file one chunk at a time, so a phone never holds a whole video in memory.
 * The root lets a server confirm that every chunk arrived intact and in order.
 */
export async function fingerprint(file: Blob, onProgress?: (fraction: number) => void): Promise<IntegrityRecord> {
  const hashes: string[] = [];
  const chunks = Math.max(1, Math.ceil(file.size / CHUNK_SIZE));
  for (let i = 0; i < chunks; i++) {
    hashes.push(await sha256(await file.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE).arrayBuffer()));
    onProgress?.((i + 1) / chunks);
  }
  const root = await sha256(new TextEncoder().encode(hashes.join('')));
  return { algorithm: 'SHA-256/chunked', chunkSize: CHUNK_SIZE, chunks, root, bytes: file.size };
}

/** Short label shown over protected video. A real one would come with the playback ticket. */
export const sessionCode = (() => {
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return 'MTS-' + hex(bytes.buffer).toUpperCase();
})();
