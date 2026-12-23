import type { LText } from './types';

export interface LiveEvent {
  id: string;
  at: number;
  /** Which module raised it, for colour and links. */
  module: string;
  text: LText;
  href?: string;
  key?: boolean;
}

/** Anything that can push events: preview script, Server-Sent Events, WebSocket. */
export interface LiveTransport {
  connect(channel: string, onEvent: (e: LiveEvent) => void, onState: (live: boolean) => void): () => void;
}

const script: Array<Omit<LiveEvent, 'id' | 'at'>> = [
  { module: 'mamela', text: { en: 'New episode ready in Mamela', st: 'Karolo e ncha e se e le teng ho Mamela' }, href: '/mamela/podcasts' },
  { module: 'leholimo', text: { en: 'Highlands outlook refreshed', st: 'Boemo ba leholimo ba lihlabeng bo nchafalitsoe' }, href: '/leholimo' },
  { module: 'mplayer', text: { en: 'A new programme has started on Motsamai One', st: 'Lenaneo le lecha le qalile ho Motsamai One' }, href: '/mplayer/guide' },
  { module: 'litaba', text: { en: 'The Litaba desk opened a new explainer', st: 'Litaba li butse tlhaloso e ncha' }, href: '/litaba', key: true },
  { module: 'lipapali', text: { en: 'Match centre updated', st: 'Setsi sa lipapali se nchafalitsoe' }, href: '/lipapali/scores' },
  { module: 'tsa-bana', text: { en: 'A new lesson is up for Grade 7', st: 'Thuto e ncha ea Sehlopha sa 7 e teng' }, href: '/tsa-bana/learn' },
];

const previewTransport: LiveTransport = {
  connect(channel, onEvent, onState) {
    const lines = channel === 'all' ? script : script.filter((s) => s.module === channel);
    const pool = lines.length ? lines : script;
    let n = 0;
    const emit = (ago = 0) => onEvent({ ...pool[n % pool.length], id: `${channel}-${n++}`, at: Date.now() - ago });
    [22, 11, 4].forEach((m) => emit(m * 60_000));
    onState(true);
    const timer = setInterval(() => !document.hidden && emit(), 14_000);
    return () => clearInterval(timer);
  },
};

const sseTransport = (url: string): LiveTransport => ({
  connect(channel, onEvent, onState) {
    const es = new EventSource(`${url}?channel=${encodeURIComponent(channel)}`);
    es.onopen = () => onState(true);
    es.onerror = () => onState(false); // EventSource reconnects by itself
    es.onmessage = (m) => {
      try {
        onEvent(JSON.parse(m.data));
      } catch {
        console.warn('Live feed: ignored a malformed event');
      }
    };
    return () => es.close();
  },
});

const url = import.meta.env.VITE_LIVE_URL as string | undefined;
export const live: LiveTransport = url ? sseTransport(url) : previewTransport;
