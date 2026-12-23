import type { ModuleManifest } from '../../platform/modules';

const manifest: ModuleManifest = {
  id: 'mine',
  path: '/mine',
  name: { en: "My Motsamai", st: "Motsamai ea ka" },
  tagline: { en: "Everything you saved and started", st: "Tseo u li bolokileng le tseo u li qalileng" },
  icon: 'library',
  accent: '#ff7a00',
  order: 30,
  nav: 'hidden',
  element: 'mine-view',
  load: () => import('./view'),
};

export default manifest;
