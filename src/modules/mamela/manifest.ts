import type { ModuleManifest } from '../../platform/modules';

const manifest: ModuleManifest = {
  id: 'mamela',
  path: '/mamela',
  name: { en: "Listen", st: "Mamela" },
  tagline: { en: "Radio, podcasts and music", st: "Seea-le-moea, lipodcast le mino" },
  icon: 'listen',
  accent: '#c77dff',
  order: 5,
  nav: 'primary',
  element: 'mamela-view',
  tabs: [
    { path: '', label: { en: "Featured", st: "Tse khethiloeng" } },
    { path: '/stations', label: { en: "Stations", st: "Liteishene" } },
    { path: '/podcasts', label: { en: "Podcasts", st: "Lipodcast" } },
    { path: '/only-here', label: { en: "Only on Motsamai", st: "Mona feela" } },
    { path: '/schedule', label: { en: "Schedule", st: "Lenaneo" } },
    { path: '/mine', label: { en: "My sounds", st: "Tsa ka" } },
  ],
  load: () => import('./view'),
};

export default manifest;
