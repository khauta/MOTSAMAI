import { Store } from './store';

export type DataMode = 'lite' | 'balanced' | 'full';
export type Theme = 'midnight' | 'oled' | 'sunset';

/** full: everything. simple: a few large doors. brief: headlines first. */
export type HomeView = 'full' | 'simple' | 'brief';
export type TextSize = 'normal' | 'large' | 'largest';

export interface Prefs {
  data: DataMode;
  theme: Theme;
  /** Restricts the whole platform to Tsa-Bana. */
  kids: boolean;
  previewNoteSeen: boolean;
  view: HomeView;
  text: TextSize;
  /** Play the next programme by itself. Off unless someone asks for it. */
  autoplay: boolean;
  /** Keep the home scene still. */
  calm: boolean;
  /** Show the visitor's own blanket as a trim under the header. */
  wear: boolean;
  /** Module ids raised to the top of the home page. */
  picks: string[];
}

const connection = (navigator as any).connection;
const slow = !!connection && (connection.saveData || /(^|-)2g|3g/.test(connection.effectiveType ?? ''));

export const prefs = new Store<Prefs>(
  { data: slow ? 'lite' : 'balanced', theme: 'midnight', kids: false, previewNoteSeen: false, view: 'full', text: 'normal', autoplay: false, calm: false, wear: false, picks: [] },
  'motsamai-prefs',
);

const applyTheme = () => {
  document.documentElement.dataset.theme = prefs.value.theme;
  document.documentElement.dataset.data = prefs.value.data;
  document.documentElement.style.setProperty('--read', { normal: '1', large: '1.12', largest: '1.25' }[prefs.value.text]);
};
applyTheme();
prefs.subscribe(applyTheme);

export const togglePick = (id: string) => {
  const p = prefs.value.picks;
  prefs.patch({ picks: p.includes(id) ? p.filter((x) => x !== id) : [...p, id] });
};

/** Kilobits per second by mode, used for honest data-cost estimates. */
const KBPS = {
  lite: { audio: 24, video: 250 },
  balanced: { audio: 64, video: 700 },
  full: { audio: 128, video: 2200 },
};

export const estimateMb = (seconds: number, kind: 'audio' | 'video', mode: DataMode = prefs.value.data) =>
  Math.max(1, Math.round((seconds * KBPS[mode][kind]) / 8 / 1000));
