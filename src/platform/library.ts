import { Store } from './store';

/** The visitor's own shelf. Stays on the device, as the product brief requires. */
interface Library {
  saved: string[];
  following: string[];
  /** Item id to position. */
  progress: Record<string, { t: number; d: number; at: number }>;
  quiz: Record<string, number>;
}

export const library = new Store<Library>({ saved: [], following: [], progress: {}, quiz: {} }, 'motsamai-library');

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [id, ...list]);

export const toggleSaved = (id: string) => library.patch({ saved: toggle(library.value.saved, id) });
export const toggleFollow = (id: string) => library.patch({ following: toggle(library.value.following, id) });
export const isSaved = (id: string) => library.value.saved.includes(id);
export const isFollowing = (id: string) => library.value.following.includes(id);

export const recordProgress = (id: string, t: number, d: number) => {
  if (!isFinite(d) || d <= 0) return;
  library.patch({ progress: { ...library.value.progress, [id]: { t, d, at: Date.now() } } });
};

export const progressOf = (id: string): number => {
  const p = library.value.progress[id];
  return p ? Math.min(1, p.t / p.d) : 0;
};

export const continuing = (): string[] =>
  Object.entries(library.value.progress)
    .filter(([, p]) => p.t > 5 && p.t / p.d < 0.95)
    .sort((a, b) => b[1].at - a[1].at)
    .map(([id]) => id);
