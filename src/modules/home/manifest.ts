import type { ModuleManifest } from '../../platform/modules';

const manifest: ModuleManifest = {
  id: 'home',
  path: '/',
  name: { en: "Home", st: "Lapeng" },
  tagline: { en: "Lesotho, from Maseru outwards", st: "Lesotho, ho tloha Maseru" },
  icon: 'home',
  accent: '#ff7a00',
  order: 0,
  nav: 'primary',
  element: 'home-view',
  load: () => import('./view'),
};

export default manifest;
