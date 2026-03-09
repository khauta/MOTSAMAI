import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface AppDB extends DBSchema {
  resources: {
    key: string;
    value: any;
  };
  cache: {
    key: string;
    value: any;
  };
}

let dbPromise: Promise<IDBPDatabase<AppDB>> | null = null;

export async function initDB() {
  if (!dbPromise) {
    dbPromise = openDB<AppDB>('app-db', 1, {
      upgrade(db) {
        db.createObjectStore('resources', { keyPath: 'id' });
        db.createObjectStore('cache', { keyPath: 'url' });
      }
    });
  }
  return dbPromise;
}

export async function saveResource(resource: any) {
  const db = await initDB();
  return db.put('resources', resource);
}

export async function getResource(id: string) {
  const db = await initDB();
  return db.get('resources', id);
}

export async function cacheData(url: string, data: any) {
  const db = await initDB();
  return db.put('cache', { url, data });
}
