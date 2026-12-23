import type { ModuleManifest } from '../../platform/modules';

const manifest: ModuleManifest = {
  id: 'lijo',
  path: '/lijo',
  name: { en: "Food", st: "Lijo" },
  tagline: { en: "Food worth sitting down for", st: "Lijo tse lokelang ho luleloa" },
  icon: 'food',
  accent: '#f08a5d',
  order: 8,
  nav: 'more',
  element: 'lijo-view',
  load: () => import('./view'),
};

export default manifest;
