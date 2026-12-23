import type { ModuleManifest } from '../../platform/modules';

const manifest: ModuleManifest = {
  id: 'studio',
  path: '/studio',
  name: { en: "Motsamai Studio" },
  tagline: { en: "Upload, manage and publish", st: "Kenya, laola, phatlalatsa" },
  icon: 'dashboard',
  accent: '#ff7a00',
  order: 33,
  nav: 'hidden',
  element: 'studio-view',
  tabs: [
    { path: '', label: { en: "Overview", st: "Kakaretso" } },
    { path: '/upload', label: { en: "Upload", st: "Kenya" } },
    { path: '/library', label: { en: "Library", st: "Polokelo ea litaba" } },
    { path: '/partners', label: { en: "Radio partners", st: "Liteishene" } },
    { path: '/people', label: { en: "People and roles", st: "Batho le mesebetsi" } },
    { path: '/storage', label: { en: "Storage", st: "Sebaka sa polokelo" } },
  ],
  load: () => import('./view'),
};

export default manifest;
