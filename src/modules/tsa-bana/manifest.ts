import type { ModuleManifest } from '../../platform/modules';

const manifest: ModuleManifest = {
  id: 'tsa-bana',
  path: '/tsa-bana',
  name: { en: "Tsa-Bana" },
  tagline: { en: "Learn, play and grow", st: "Ithute, bapala, hola" },
  icon: 'learn',
  accent: '#5fc27e',
  order: 6,
  nav: 'primary',
  element: 'tsa-bana-view',
  tabs: [
    { path: '', label: { en: "Start", st: "Qala" } },
    { path: '/learn', label: { en: "Learn", st: "Ithute" } },
    { path: '/lilotho', label: { en: 'Riddles', st: 'Lilotho' } },
    { path: '/play', label: { en: "Play", st: "Bapala" } },
    { path: '/watch', label: { en: "Watch", st: "Shebella" } },
    { path: '/parents', label: { en: "Parents and teachers", st: "Batsoali le matichere" } },
  ],
  load: () => import('./view'),
};

export default manifest;
