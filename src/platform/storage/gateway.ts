import type { StorageAdapter, UploadTask } from './adapter';
import { sha256 } from '../integrity';

/**
 * Client for the Motsamai media gateway described in docs/PLATFORM_PLAN.md.
 * Google Drive and the Node stream server share it: the browser sees one protocol,
 * and Google credentials stay on the server.
 *
 *   POST   /uploads                {target,uploadId,name,type,integrity} -> {received:number}
 *   PATCH  /uploads/:id/chunks/:n  bytes, X-Chunk-SHA256                 -> 204
 *   POST   /uploads/:id/complete                                         -> {ref,type}
 *   POST   /playback-tickets       {ref}                                 -> {url}
 *   DELETE /media/:ref
 */
const base = (import.meta.env.VITE_GATEWAY_URL as string | undefined)?.replace(/\/$/, '');

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function call(path: string, init: RequestInit = {}, attempts = 4): Promise<Response> {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(base + path, { credentials: 'include', ...init });
      if (res.ok) return res;
      // A refusal will not change on retry; an overloaded server might.
      if ((res.status < 500 && res.status !== 429) || i >= attempts) {
        throw Object.assign(new Error(`The media gateway answered ${res.status}`), { final: true });
      }
    } catch (e: any) {
      if (e.final || e.name === 'AbortError' || i >= attempts) throw e;
    }
    await wait(500 * 2 ** i);
    init.signal?.throwIfAborted();
  }
}

const json = (body: unknown, signal?: AbortSignal): RequestInit => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
  signal,
});

const gatewayAdapter = (target: string, name: string, about: string): StorageAdapter => ({
  id: target,
  name,
  about,
  unavailable: () => (base ? null : 'Set VITE_GATEWAY_URL once the media gateway is running'),
  async upload({ file, uploadId, integrity, onProgress, signal }: UploadTask) {
    const id = encodeURIComponent(uploadId);
    const start = await call('/uploads', json({ target, uploadId, name: file.name, type: file.type, integrity }, signal));
    const { received } = (await start.json()) as { received: number };
    for (let n = received; n < integrity.chunks; n++) {
      const from = n * integrity.chunkSize;
      const chunk = await file.slice(from, from + integrity.chunkSize).arrayBuffer();
      await call(`/uploads/${id}/chunks/${n}`, {
        method: 'PATCH',
        body: chunk,
        headers: { 'X-Chunk-SHA256': await sha256(chunk) },
        signal,
      });
      onProgress(from + chunk.byteLength);
    }
    return (await call(`/uploads/${id}/complete`, { method: 'POST', signal })).json();
  },
  async resolve(ref) {
    return (await (await call('/playback-tickets', json({ ref }))).json()).url;
  },
  async remove(ref) {
    await call(`/media/${encodeURIComponent(ref)}`, { method: 'DELETE' });
  },
});

export const driveAdapter = gatewayAdapter(
  'drive', 'Google Drive', 'Heavy originals and shared folders in Google Workspace, through the gateway.');
export const nodeAdapter = gatewayAdapter(
  'node', 'Motsamai stream server', 'A light Node server with a streaming front, close to Maseru.');
