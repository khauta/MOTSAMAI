import { Store } from './store';

export type DataMode = 'lite' | 'balanced' | 'full';
export type Theme = 'midnight' | 'oled' | 'sunset';

export interface Prefs {
  data: DataMode;
  theme: Theme;
  /** Restricts the whole platform to Tsa-Bana. */
  kids: boolean;
  previewNoteSeen: boolean;
}

const connection = (navigator as any).connection;
const slow = !!connection && (connection.saveData || /(^|-)2g|3g/.test(connection.effectiveType ?? ''));

export const prefs = new Store<Prefs>(
  { data: slow ? 'lite' : 'balanced', theme: 'midnight', kids: false, previewNoteSeen: false },
  'motsamai-prefs',
);

const applyTheme = () => {
  document.documentElement.dataset.theme = prefs.value.theme;
  document.documentElement.dataset.data = prefs.value.data;
};
applyTheme();
prefs.subscribe(applyTheme);

/** Kilobits per second by mode, used for honest data-cost estimates. */
const KBPS = {
  lite: { audio: 24, video: 250 },
  balanced: { audio: 64, video: 700 },
  full: { audio: 128, video: 2200 },
};

export const estimateMb = (seconds: number, kind: 'audio' | 'video', mode: DataMode = prefs.value.data) =>
  Math.max(1, Math.round((seconds * KBPS[mode][kind]) / 8 / 1000));
