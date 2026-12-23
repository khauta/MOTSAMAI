import type { ModuleManifest } from '../../platform/modules';
import { categoryName } from '../../ui/format';

const manifest: ModuleManifest = {
  id: 'tlhaho',
  path: '/tlhaho',
  name: { en: "Nature", st: "Tlhaho" },
  tagline: { en: "Nature and the planet", st: "Tlhaho le lefats’e" },
  icon: 'nature',
  accent: '#7fb655',
  order: 11,
  nav: 'more',
  element: 'magazine-view',
  tabs: [
    { path: '', label: { en: 'All', st: 'Tsohle' } },
    ...['plants', 'animals', 'climate'].map((c) => ({ path: `/section/${c}`, label: categoryName(c) })),
  ],
  load: () => import('../../ui/magazine-view'),
};

export default manifest;
