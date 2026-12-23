import type { ModuleManifest } from '../../platform/modules';

const manifest: ModuleManifest = {
  id: 'device',
  path: '/device',
  name: { en: "Play a file", st: "Bapala faele" },
  tagline: { en: "Your own audio and video, and one-hour sharing", st: "Lifaele tsa hau, le ho arolelana hora" },
  icon: 'folder',
  accent: '#ff7a00',
  order: 32,
  nav: 'hidden',
  element: 'device-view',
  load: () => import('./view'),
};

export default manifest;
