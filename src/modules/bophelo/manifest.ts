import type { ModuleManifest } from '../../platform/modules';
import { categoryName } from '../../ui/format';

const manifest: ModuleManifest = {
  id: 'bophelo',
  path: '/bophelo',
  name: { en: "Health", st: "Bophelo" },
  tagline: { en: "Health, body and mind", st: "’Mele le kelello" },
  icon: 'health',
  accent: '#ee7f86',
  order: 13,
  nav: 'more',
  element: 'magazine-view',
  tabs: [
    { path: '', label: { en: 'All', st: 'Tsohle' } },
    ...['body', 'mind', 'movement'].map((c) => ({ path: `/section/${c}`, label: categoryName(c) })),
  ],
  load: () => import('../../ui/magazine-view'),
};

export default manifest;
