import type { IntegrityRecord } from '../types';

/**
 * The one seam between the Studio and wherever media lives.
 * Google Drive, a small Node server or cloud storage are each one implementation.
 */
export interface UploadTask {
  file: File;
  /** Stable id, so an interrupted upload resumes instead of restarting. */
  uploadId: string;
  integrity: IntegrityRecord;
  onProgress: (sentBytes: number) => void;
  signal: AbortSignal;
}

export interface StoredMedia {
  /** Opaque reference such as `local:abc` or `drive:1x9…`. Never a permanent public URL. */
  ref: string;
  type: string;
}

export interface StorageAdapter {
  id: string;
  name: string;
  about: string;
  /** Null when ready to use; otherwise what is still missing. */
  unavailable(): string | null;
  upload(task: UploadTask): Promise<StoredMedia>;
  /** Turns a reference into something a media element can play now. */
  resolve(ref: string): Promise<string>;
  remove(ref: string): Promise<void>;
}
