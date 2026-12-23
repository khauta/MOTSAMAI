import type { ModuleManifest } from '../../platform/modules';
import { categoryName } from '../../ui/format';

const manifest: ModuleManifest = {
  id: 'khoebo',
  path: '/khoebo',
  name: { en: "Business", st: "Khoebo" },
  tagline: { en: "Work, money and enterprise", st: "Mosebetsi, chelete le khoebo" },
  icon: 'business',
  accent: '#d6a24a',
  order: 12,
  nav: 'more',
  element: 'magazine-view',
  tabs: [
    { path: '', label: { en: 'All', st: 'Tsohle' } },
    ...['small-business', 'money', 'farming'].map((c) => ({ path: `/section/${c}`, label: categoryName(c) })),
  ],
  load: () => import('../../ui/magazine-view'),
};

export default manifest;
