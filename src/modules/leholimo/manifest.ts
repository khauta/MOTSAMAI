import type { ModuleManifest } from '../../platform/modules';

const manifest: ModuleManifest = {
  id: 'leholimo',
  path: '/leholimo',
  name: { en: "Leholimo" },
  tagline: { en: "Weather for all ten districts", st: "Boemo ba leholimo litereke tsohle" },
  icon: 'weather',
  accent: '#6db3e8',
  order: 3,
  nav: 'primary',
  element: 'leholimo-view',
  load: () => import('./view'),
};

export default manifest;
