import { initDB } from './storage';

export interface OfflineResource {
  id: string;
  title: string;
  blob: Blob;
  mimeType: string;
  timestamp: number;
}

class OfflineMediaManager {
  /**
   * Downloads and saves a media file entirely in IndexedDB as a Blob
   */
  public async downloadMedia(id: string, title: string, url: string): Promise<void> {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch media file: ${response.statusText}`);
      }
      
      const blob = await response.blob();
      const resource: OfflineResource = {
        id,
        title,
        blob,
        mimeType: blob.type,
        timestamp: Date.now()
      };

      const db = await initDB();
      await db.put('resources', resource);
      console.log(`OfflineMediaManager: Successfully saved ${title} offline.`);
    } catch (e) {
      console.error(`OfflineMediaManager: Failed to save media ${id} offline`, e);
      throw e;
    }
  }

  /**
   * Verifies if a specific media resource is cached locally
   */
  public async isCached(id: string): Promise<boolean> {
    try {
      const db = await initDB();
      const item = await db.get('resources', id);
      return !!item;
    } catch (e) {
      return false;
    }
  }

  /**
   * Retrieves a safe local URL referencing the cached Blob
   */
  public async getLocalPlaybackUrl(id: string): Promise<string | null> {
    try {
      const db = await initDB();
      const resource: OfflineResource | undefined = await db.get('resources', id);
      if (resource && resource.blob) {
        return URL.createObjectURL(resource.blob);
      }
      return null;
    } catch (e) {
      console.error(`OfflineMediaManager: Failed to get local URL for ${id}`, e);
      return null;
    }
  }

  /**
   * Deletes a cached media file to reclaim storage
   */
  public async deleteCachedMedia(id: string): Promise<void> {
    try {
      const db = await initDB();
      await db.delete('resources', id);
      console.log(`OfflineMediaManager: Deleted cached media ${id}`);
    } catch (e) {
      console.error(`OfflineMediaManager: Failed to delete media ${id}`, e);
    }
  }

  /**
   * Lists all cached resources
   */
  public async listCachedResources(): Promise<Omit<OfflineResource, 'blob'>[]> {
    try {
      const db = await initDB();
      const all: OfflineResource[] = await db.getAll('resources');
      return all.map(({ id, title, mimeType, timestamp }) => ({
        id,
        title,
        mimeType,
        timestamp
      }));
    } catch (e) {
      return [];
    }
  }
}

export const offlineMediaManager = new OfflineMediaManager();
