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
    { path: '', label: { en: "Overview" } },
    { path: '/upload', label: { en: "Upload" } },
    { path: '/library', label: { en: "Library" } },
    { path: '/partners', label: { en: "Radio partners" } },
    { path: '/people', label: { en: "People and roles" } },
    { path: '/storage', label: { en: "Storage" } },
  ],
  load: () => import('./view'),
};

export default manifest;
