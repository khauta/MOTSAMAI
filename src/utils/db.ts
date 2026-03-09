const DB_NAME = 'sounds-radio-db';
const DB_VERSION = 1;
const STORE_NAME = 'playback-state';

export interface PlaybackState {
    fileHandle?: FileSystemFileHandle;
    file?: File;
    currentTime: number;
    show: any; // RadioShow
    timestamp: number;
}

export const openDB = (): Promise<IDBDatabase> => {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);

        request.onupgradeneeded = (event) => {
            const db = (event.target as IDBOpenDBRequest).result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME);
            }
        };
    });
};

export const savePlaybackState = async (state: Omit<PlaybackState, 'timestamp'>) => {
    const db = await openDB();
    return new Promise<void>((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.put({ ...state, timestamp: Date.now() }, 'current');

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve();
    });
};

export const getPlaybackState = async (): Promise<PlaybackState | undefined> => {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get('current');

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
    });
};

export const clearPlaybackState = async () => {
    const db = await openDB();
    return new Promise<void>((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.delete('current');

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve();
    });
};
