import type { ModuleManifest } from '../../platform/modules';
import { categoryName } from '../../ui/format';

const manifest: ModuleManifest = {
  id: 'boqapi',
  path: '/boqapi',
  name: { en: "Ideas", st: "Boqapi" },
  tagline: { en: "Ideas, technology and what comes next", st: "Mehopolo le theknoloji" },
  icon: 'ideas',
  accent: '#8ea2ff',
  order: 14,
  nav: 'more',
  element: 'magazine-view',
  tabs: [
    { path: '', label: { en: 'All', st: 'Tsohle' } },
    ...['energy', 'language', 'creators'].map((c) => ({ path: `/section/${c}`, label: categoryName(c) })),
  ],
  load: () => import('../../ui/magazine-view'),
};

export default manifest;
