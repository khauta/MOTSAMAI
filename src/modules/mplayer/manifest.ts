import type { ModuleManifest } from '../../platform/modules';

const manifest: ModuleManifest = {
  id: 'mplayer',
  path: '/mplayer',
  name: { en: "mPlayer" },
  tagline: { en: "Watch live and on demand", st: "Shebella ka nako ea hau" },
  icon: 'tv',
  accent: '#ff7a00',
  order: 4,
  nav: 'primary',
  element: 'mplayer-view',
  tabs: [
    { path: '', label: { en: "Featured", st: "Tse khethiloeng" } },
    { path: '/live', label: { en: "Live channels", st: "Likanale" } },
    { path: '/guide', label: { en: "TV guide", st: "Lenaneo la TV" } },
    { path: '/categories', label: { en: "Categories", st: "Mekhahlelo" } },
    { path: '/shorts', label: { en: "Shorts", st: "Tse khuts’oane" } },
    { path: '/az', label: { en: "A to Z", st: "A ho isa Z" } },
    { path: '/mine', label: { en: "My list", st: "Lethathamo la ka" } },
  ],
  load: () => import('./view'),
};

export default manifest;
