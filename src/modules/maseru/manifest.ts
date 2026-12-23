import type { ModuleManifest } from '../../platform/modules';

const manifest: ModuleManifest = {
  id: 'maseru',
  path: '/maseru',
  name: { en: "Maseru" },
  tagline: { en: "The capital and every district around it", st: "Motse-moholo le litereke tsohle" },
  icon: 'pin',
  accent: '#35d0c3',
  order: 7,
  nav: 'more',
  element: 'maseru-view',
  load: () => import('./view'),
};

export default manifest;
