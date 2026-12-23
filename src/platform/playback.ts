import type { ContentItem } from './types';
import type { RadioShow } from '../types';
import { tx } from './types';
import { availability } from './region';
import { resolveMedia } from './storage';
import { library } from './library';
import { playbackService } from '../services/playback.service';
import { localizationService } from '../services/localization.service';
import { offlineMediaManager } from '../services/offline-media.manager';
import { toast } from './toast';

/**
 * The Motsamai whistle: four short original notes, made in the browser, played before
 * exclusive editions. It is the audible label. The label that survives copying is mixed
 * into the file on the server (see the plan).
 */
export function whistle(): Promise<void> {
  return new Promise((done) => {
    try {
      const ctx = new AudioContext();
      const out = ctx.createGain();
      out.gain.value = 0.16;
      out.connect(ctx.destination);
      const notes: Array<[number, number, number]> = [[1174, 0, 0.16], [1568, 0.17, 0.2], [1396, 0.4, 0.13], [1760, 0.55, 0.42]];
      for (const [hz, at, len] of notes) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const t = ctx.currentTime + 0.03 + at;
        osc.frequency.setValueAtTime(hz * 0.94, t);
        osc.frequency.exponentialRampToValueAtTime(hz, t + 0.05);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(1, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, t + len);
        osc.connect(g).connect(out);
        osc.start(t);
        osc.stop(t + len + 0.02);
      }
      setTimeout(() => { ctx.close(); done(); }, 1050);
    } catch {
      done();
    }
  });
}

export const toShow = (item: ContentItem, url: string): RadioShow => {
  const lang = localizationService.getLanguage();
  return {
    id: item.id,
    title: tx(item.title, lang),
    description: item.series ?? tx(item.summary, lang),
    presenters: item.source.name,
    startTime: '', endTime: '',
    imageUrl: item.image ?? '',
    audioUrl: url,
    mediaType: item.kind === 'video' || item.kind === 'live-tv' ? 'video' : 'audio',
    isLive: item.kind === 'live-radio' || item.kind === 'live-tv',
  };
};

let request = 0;

/** The only way catalogue media starts: rules first, then label, then sound. */
export async function playItem(item: ContentItem): Promise<void> {
  const mine = ++request;
  const st = localizationService.getLanguage() === 'st';
  if (!availability(item).ok) {
    toast(st ? 'Ha e fumanehe sebakeng sa hau' : 'This is not available where you are', 'error');
    return;
  }
  if (!item.media) return;
  const current = playbackService.getState();
  if (current.show?.id === item.id) {
    playbackService.togglePlay();
    return;
  }
  try {
    const offline = item.rights.offline ? await offlineMediaManager.getLocalPlaybackUrl(item.id) : null;
    const url = offline ?? (await resolveMedia(item.media.src));
    if (mine !== request) return;
    const saved = library.value.progress[item.id];
    if (item.watermark?.sound) {
      playbackService.pause();
      await whistle();
      if (mine !== request) return; // something else was chosen during the ident
    }
    playbackService.play(toShow(item, url));
    if (saved && saved.t > 5 && saved.t / saved.d < 0.95) playbackService.seek(saved.t);
  } catch (e) {
    console.error('Playback could not start', e);
    toast(st ? 'E hlolehile ho bapala. Leka hape.' : 'That could not be played. Try again.', 'error');
  }
}
