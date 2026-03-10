import { openDB as idbOpen, IDBPDatabase } from 'idb';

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

export const openDB = async (): Promise<IDBPDatabase> => {
    return idbOpen(DB_NAME, DB_VERSION, {
        upgrade(db) {
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME);
            }
        },
    });
};

export const savePlaybackState = async (state: Omit<PlaybackState, 'timestamp'>) => {
    const fullState = { ...state, timestamp: Date.now() };
    
    // Sync to localStorage for immediate UI recovery
    try {
        const syncState = {
            currentTime: fullState.currentTime,
            show: fullState.show,
            timestamp: fullState.timestamp
        };
        localStorage.setItem('sounds-radio-last-played', JSON.stringify(syncState));
    } catch (e) {
        console.warn('Failed to sync playback state to localStorage', e);
    }

    const db = await openDB();
    await db.put(STORE_NAME, fullState, 'current');
};

export const getPlaybackState = async (): Promise<PlaybackState | undefined> => {
    let localState: PlaybackState | undefined;
    try {
        const localRaw = localStorage.getItem('sounds-radio-last-played');
        if (localRaw) {
            localState = JSON.parse(localRaw);
        }
    } catch(e) {}

    const db = await openDB();
    const idbState = await db.get(STORE_NAME, 'current');
    
    return idbState || localState;
};

export const clearPlaybackState = async () => {
    localStorage.removeItem('sounds-radio-last-played');
    const db = await openDB();
    await db.delete(STORE_NAME, 'current');
};
