import type { ModuleManifest } from '../../platform/modules';

const manifest: ModuleManifest = {
  id: 'litaba',
  path: '/litaba',
  name: { en: "News", st: "Litaba" },
  tagline: { en: "News, explained calmly", st: "Litaba, li hlalositsoe ka khutso" },
  icon: 'news',
  accent: '#e2574c',
  order: 1,
  nav: 'primary',
  element: 'litaba-view',
  tabs: [
    { path: '', label: { en: "Top stories", st: "Tse ka sehloohong" } },
    { path: '/live', label: { en: "Live", st: "E phelang" } },
    { path: '/section/maseru', label: { en: "Maseru" } },
    { path: '/section/lesotho', label: { en: "Lesotho" } },
    { path: '/section/africa', label: { en: "Africa", st: "Afrika" } },
    { path: '/section/world', label: { en: "World", st: "Lefats’e" } },
    { path: '/section/business', label: { en: "Business", st: "Khoebo" } },
    { path: '/section/technology', label: { en: "Technology", st: "Theknoloji" } },
    { path: '/section/health', label: { en: "Health", st: "Bophelo" } },
  ],
  load: () => import('./view'),
};

export default manifest;
