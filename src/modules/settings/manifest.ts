import type { ModuleManifest } from '../../platform/modules';

const manifest: ModuleManifest = {
  id: 'settings',
  path: '/settings',
  name: { en: "Settings", st: "Litlhophiso" },
  tagline: { en: "Language, data, region and theme", st: "Puo, data, sebaka le ’mala" },
  icon: 'settings',
  accent: '#ff7a00',
  order: 31,
  nav: 'hidden',
  element: 'settings-view',
  load: () => import('./view'),
};

export default manifest;
