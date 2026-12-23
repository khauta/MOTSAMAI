export interface RadioShow {
  id: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  imageUrl: string;
  presenters?: string;
  isLive?: boolean;
  audioUrl?: string; // URL for local audio playback
  fileName?: string; // Name of the local file
  mediaType?: 'audio' | 'video';
  isLocal?: boolean;
  isShared?: boolean;
  file?: File;
  expiresAt?: number;
  shareId?: string;
}