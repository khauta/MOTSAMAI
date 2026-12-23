import type { ModuleManifest } from '../../platform/modules';

const manifest: ModuleManifest = {
  id: 'lipapali',
  path: '/lipapali',
  name: { en: "Sport", st: "Lipapali" },
  tagline: { en: "Sport, from the village pitch to the big stadium", st: "Lipapali, ho tloha lebaleng la motse" },
  icon: 'sport',
  accent: '#e3b23c',
  order: 2,
  nav: 'primary',
  element: 'lipapali-view',
  tabs: [
    { path: '', label: { en: "Latest", st: "Tse ncha" } },
    { path: '/scores', label: { en: "Scores and fixtures", st: "Liphetho le lipapali" } },
    { path: '/tables', label: { en: "Tables", st: "Litafole" } },
    { path: '/section/football', label: { en: "Football", st: "Bolo ea maoto" } },
    { path: '/section/athletics', label: { en: "Athletics", st: "Lebelo" } },
    { path: '/section/horse-racing', label: { en: "Horse racing", st: "Mojaho oa lipere" } },
    { path: '/section/netball', label: { en: "Netball", st: "Netbolo" } },
  ],
  load: () => import('./view'),
};

export default manifest;
