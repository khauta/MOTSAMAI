import type { ModuleManifest } from '../../platform/modules';
import { categoryName } from '../../ui/format';

const manifest: ModuleManifest = {
  id: 'maeto',
  path: '/maeto',
  name: { en: "Travel", st: "Maeto" },
  tagline: { en: "Travel, roads and places", st: "Maeto, litsela le libaka" },
  icon: 'travel',
  accent: '#4fb3a5',
  order: 10,
  nav: 'more',
  element: 'magazine-view',
  tabs: [
    { path: '', label: { en: 'All', st: 'Tsohle' } },
    ...['roads', 'places', 'outdoors'].map((c) => ({ path: `/section/${c}`, label: categoryName(c) })),
  ],
  load: () => import('../../ui/magazine-view'),
};

export default manifest;
