import type { ContentItem, LText, ModuleId } from './types';

/**
 * The contract every module signs. A module is a folder in `src/modules/<id>/` with a
 * `manifest.ts` (small, always loaded) and a view (loaded only when visited).
 * Add a folder and it appears in navigation, routing and search; delete it and it is gone.
 */
export interface ModuleManifest {
  id: ModuleId;
  path: string;
  name: LText;
  tagline: LText;
  icon: string;
  accent: string;
  order: number;
  /** primary: top bar. more: "More" menu. hidden: reachable but not listed. */
  nav: 'primary' | 'more' | 'hidden';
  /** Section tabs shown under the module masthead. `path` is relative to the module. */
  tabs?: Array<{ path: string; label: LText }>;
  /** Custom element rendered for this module. */
  element: string;
  load: () => Promise<unknown>;
}

const found = import.meta.glob<{ default: ModuleManifest }>('../modules/*/manifest.ts', { eager: true });

export const modules: ModuleManifest[] = Object.values(found)
  .map((m) => m.default)
  .sort((a, b) => a.order - b.order);

export const getModule = (id: ModuleId) => modules.find((m) => m.id === id);

export const matchModule = (path: string): ModuleManifest | undefined => {
  const first = '/' + (path.split('/')[1] || '');
  return modules.find((m) => m.path === first);
};

/** Single source of truth for item URLs. */
export const itemHref = (item: ContentItem): string => {
  switch (item.kind) {
    case 'video':
    case 'live-tv':
      if (item.category === 'children') return `/tsa-bana/watch/${item.id}`;
      return `/mplayer/watch/${item.id}`;
    case 'audio':
      return `/mamela/episode/${item.id}`;
    case 'live-radio':
      return `/mamela/station/${item.id}`;
    case 'lesson':
      return `/tsa-bana/lesson/${item.id}`;
    case 'recipe':
      return `/lijo/recipe/${item.id}`;
    default:
      return `${getModule(item.module)?.path ?? '/litaba'}/article/${item.id}`;
  }
};
