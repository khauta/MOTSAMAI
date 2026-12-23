import type { ModuleManifest } from '../../platform/modules';
import { categoryName } from '../../ui/format';

const manifest: ModuleManifest = {
  id: 'setso',
  path: '/setso',
  name: { en: "Culture", st: "Setso" },
  tagline: { en: "Culture, art and heritage", st: "Setso, bonono le lefa" },
  icon: 'culture',
  accent: '#d9709b',
  order: 9,
  nav: 'more',
  element: 'magazine-view',
  tabs: [
    { path: '', label: { en: 'All', st: 'Tsohle' } },
    ...['art', 'heritage', 'music', 'words'].map((c) => ({ path: `/section/${c}`, label: categoryName(c) })),
  ],
  load: () => import('../../ui/magazine-view'),
};

export default manifest;
