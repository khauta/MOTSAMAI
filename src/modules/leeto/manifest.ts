import type { ModuleManifest } from '../../platform/modules';

const manifest: ModuleManifest = {
  id: 'leeto',
  path: '/leeto',
  name: { en: 'Journey', st: 'Leeto' },
  tagline: { en: 'Walk ten districts, weave one blanket', st: 'Tsamaea litereke tse leshome, u lohe kobo' },
  icon: 'route',
  accent: '#e2557b',
  order: 20,
  nav: 'more',
  element: 'leeto-view',
  load: () => import('./view'),
};

export default manifest;
