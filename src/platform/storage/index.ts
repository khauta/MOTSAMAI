import { localAdapter } from './local';
import { driveAdapter, nodeAdapter } from './gateway';
import type { StorageAdapter } from './adapter';

export * from './adapter';

/** Register another backend by adding it here. Nothing else changes. */
export const adapters: StorageAdapter[] = [localAdapter, driveAdapter, nodeAdapter];

const forRef = (ref: string) => adapters.find((a) => ref.startsWith(a.id + ':'));

/** Plain URLs pass through; adapter references are exchanged for a playable URL. */
export const resolveMedia = async (src: string): Promise<string> => forRef(src)?.resolve(src) ?? src;
export const removeMedia = async (src: string): Promise<void> => forRef(src)?.remove(src);
