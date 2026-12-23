import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, increment, onSnapshot, getDoc, deleteDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { getAnalytics } from 'firebase/analytics';

// Real Firebase configuration provided by user
const firebaseConfig = {
  apiKey: "AIzaSyDwElwO9NmxfR-kjWA7eN0070MNXQs3tYA",
  authDomain: "ka-ho-motsamai.firebaseapp.com",
  projectId: "ka-ho-motsamai",
  storageBucket: "ka-ho-motsamai.firebasestorage.app",
  messagingSenderId: "251490076711",
  appId: "1:251490076711:web:7d7e2ab7f6059f69d7a602",
  measurementId: "G-PSVX8MM5RN"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Initialize Analytics if supported in the environment (browser)
let analytics;
if (typeof window !== 'undefined') {
  analytics = getAnalytics(app);
}

// ==========================================
// ADVANCED ANALYTICS PLACEHOLDERS
// Strict requirement constraints for future Admin/Creator Apps
// ==========================================

export interface MediaEngagementData {
  mediaId: string;
  userId?: string;          // Future proofing for logged-in users
  timeSpentSeconds: number; // How much time they spent listening/watching
  categoryTag?: string;     // High level category or tag_name
  isReturnVisit?: boolean;  // Did they come back to play the same media?
}

/**
 * Placeholder for tracking detailed media interaction
 * Will eventually sync with Firestore or Firebase Analytics for the creator dashboard.
 */
export async function trackMediaEngagement(data: MediaEngagementData) {
  console.log('[Analytics Placeholder] Emitting advanced engagement:', data);
  // Future implementation:
  // 1. Send deep dive analytics events via `logEvent(analytics, 'media_engagement', data)`
  // 2. Or, sync specific retention metrics to a `media_analytics` Firestore collection 
}


// API methods can be added here
export async function fetchLiveFeed() {
  // Placeholder for real Firebase integration
  return Promise.resolve([]);
}

export async function incrementPodcastViews(podcastId: string) {
  if (!podcastId) return;
  const podcastRef = doc(db, 'podcasts', podcastId);
  try {
    // Merge true ensures the document is created if it does not exist
    await setDoc(podcastRef, { views: increment(1) }, { merge: true });
  } catch (error) {
    console.error('Failed to increment views for podcast ' + podcastId, error);
  }
}

export function subscribeToPodcastViews(podcastId: string, callback: (views: number) => void) {
  if (!podcastId) return () => {};
  const podcastRef = doc(db, 'podcasts', podcastId);
  return onSnapshot(podcastRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.data();
      callback(data.views || 0);
    } else {
      callback(0);
    }
  }, (error) => {
    console.error('Failed to subscribe to views for podcast ' + podcastId, error);
  });
}

// ==========================================
// TEMPORARY MEDIA SHARING SYSTEM (ON-THE-FLY)
// ==========================================

export interface SharedTrack {
  id: string;
  title: string;
  mediaType: 'audio' | 'video';
  contentType: string;
  downloadUrl: string;
  storagePath: string;
  createdAt: number;
  expiresAt: number;
}

/**
 * Uploads a local file to Firebase Storage and registers it in Firestore with a 1-hour expiration.
 */
export async function uploadSharedTrack(
  file: File,
  title: string,
  mediaType: 'audio' | 'video',
  onProgress?: (progress: number) => void
): Promise<SharedTrack> {
  // Generate unique sharing ID
  const id = Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
  const fileExt = file.name.split('.').pop() || (mediaType === 'video' ? 'mp4' : 'mp3');
  
  // Storage reference path
  const storagePath = `shared_tracks/${id}.${fileExt}`;
  const fileRef = ref(storage, storagePath);
  
  // Perform resumable upload for progress updates
  const uploadTask = uploadBytesResumable(fileRef, file);
  
  return new Promise((resolve, reject) => {
    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        if (onProgress) onProgress(progress);
      },
      (error) => {
        console.error('Firebase Storage upload failed:', error);
        reject(error);
      },
      async () => {
        try {
          const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
          const expiresAt = Date.now() + 60 * 60 * 1000; // 1 hour expiration
          
          const trackData: SharedTrack = {
            id,
            title: title || file.name,
            mediaType,
            contentType: file.type || `${mediaType}/${fileExt}`,
            downloadUrl,
            storagePath,
            createdAt: Date.now(),
            expiresAt
          };
          
          // Save metadata in Firestore
          await setDoc(doc(db, 'shared_tracks', id), trackData);
          
          resolve(trackData);
        } catch (err) {
          console.error('Failed to finalize shared track metadata:', err);
          reject(err);
        }
      }
    );
  });
}

/**
 * Fetches the metadata of a shared track. Automatically purges it if expired.
 */
export async function fetchSharedTrack(id: string): Promise<SharedTrack | null> {
  try {
    const docRef = doc(db, 'shared_tracks', id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const data = docSnap.data() as SharedTrack;
      
      // Expired? Lazy cleanup on access
      if (Date.now() > data.expiresAt) {
        console.log(`Shared track ${id} has expired. Performing lazy cleanup...`);
        cleanupSharedTrack(data).catch(err => console.error('Non-blocking cleanup failed:', err));
        return null;
      }
      return data;
    }
    return null;
  } catch (error) {
    console.error('Failed to fetch shared track metadata:', error);
    return null;
  }
}

/**
 * Deletes the track record from Firestore and the binary file from Firebase Storage.
 */
export async function cleanupSharedTrack(track: SharedTrack): Promise<void> {
  try {
    // 1. Delete from storage
    const fileRef = ref(storage, track.storagePath);
    await deleteObject(fileRef).catch(err => {
      console.warn(`Storage delete warning for track ${track.id}:`, err);
    });
    
    // 2. Delete from firestore
    await deleteDoc(doc(db, 'shared_tracks', track.id));
    console.log(`Cleaned up expired track ${track.id} successfully.`);
  } catch (error) {
    console.error(`Failed to clean up expired track ${track.id}:`, error);
  }
}
