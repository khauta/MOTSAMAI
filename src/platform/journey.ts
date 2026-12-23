import { Store } from './store';
import { getModule } from './modules';
import { prefs } from './prefs';
import { content } from './content/repository';
import { playbackService } from '../services/playback.service';
import type { ContentItem, LText } from './types';

/**
 * Leeto: the walk through the ten districts. Finishing something moves the traveller and
 * weaves one stripe. It never expires and nothing is lost by resting. Kept on this device.
 */
export interface Step { id: string; module: string; kind: string; at: number }

export interface Stop { code: string; name: string; x: number; y: number; note: LText }

/** The road, in order, starting and ending in Maseru. x and y come from each town's longitude and latitude. */
export const ROAD: Stop[] = [
  { code: 'LS-A', name: 'Maseru', x: 84, y: 142, note: { en: 'The capital, on the Mohokare. Every walk here starts on Kingsway.', st: 'Motse-moholo, pel’a Mohokare. Leeto le leng le le leng le qala Kingsway.' } },
  { code: 'LS-D', name: 'Berea', x: 129, y: 110, note: { en: 'Teyateyaneng, or simply TY, is known for its weavers.', st: 'Teyateyaneng, kapa TY feela, e tsebahala ka balohi ba eona.' } },
  { code: 'LS-C', name: 'Leribe', x: 183, y: 54, note: { en: 'Dinosaurs left footprints in the stone near Hlotse.', st: 'Li-dinosaur li siile mehlala lejoeng haufi le Hlotse.' } },
  { code: 'LS-B', name: 'Butha-Buthe', x: 217, y: 34, note: { en: 'The road climbs from here to Oxbow and the winter snow.', st: 'Tsela e nyoloha mona ho ea Oxbow, moo lehloa le oelang mariha.' } },
  { code: 'LS-J', name: 'Mokhotlong', x: 360, y: 138, note: { en: 'Home of Thabana Ntlenyana, 3,482 metres: the highest point in southern Africa.', st: 'Lehae la Thabana Ntlenyana, limithara tse 3 482: ntlha e phahameng ka ho fetisisa Afrika e boroa.' } },
  { code: 'LS-K', name: 'Thaba-Tseka', x: 280, y: 184, note: { en: 'Katse Dam holds highland water between the ridges.', st: 'Letamo la Katse le boloka metsi a lihlaba pakeng tsa lithaba.' } },
  { code: 'LS-H', name: 'Qacha’s Nek', x: 292, y: 302, note: { en: 'Sehlabathebe, the first national park, lies on this side of the mountains.', st: 'Sehlabathebe, serapa sa pele sa sechaba, se ka lehlakoreng lena la lithaba.' } },
  { code: 'LS-G', name: 'Quthing', x: 122, y: 360, note: { en: 'At Masitise a missionary built his house inside a cave.', st: 'Masitise moruti o ile a haha ntlo ea hae ka lehaheng.' } },
  { code: 'LS-F', name: 'Mohale’s Hoek', x: 82, y: 310, note: { en: 'Named after Mohale, a brother of Moshoeshoe I.', st: 'E reheletsoe ka Mohale, ngoan’abo Moshoeshoe I.' } },
  { code: 'LS-E', name: 'Mafeteng', x: 42, y: 244, note: { en: 'The last long stretch of lowland before the capital.', st: 'Karolo ea ho qetela ea mabalane pele ho motse-moholo.' } },
];

/** Things to finish between one district and the next. */
export const PER_STOP = 3;

export const journey = new Store<{ steps: Step[] }>({ steps: [] }, 'motsamai-journey');
/** Set when the traveller reaches a district, until the visitor closes the card. */
export const arrival = new Store<{ stop: Stop; home: boolean } | null>(null);

export const where = (count = journey.value.steps.length) => {
  const legs = Math.floor(count / PER_STOP);
  return {
    here: ROAD[legs % ROAD.length],
    next: ROAD[(legs + 1) % ROAD.length],
    /** Districts seen at least once. */
    reached: Math.min(ROAD.length, legs + 1),
    /** Position between two districts, 0 to 1. */
    part: (count % PER_STOP) / PER_STOP,
    left: PER_STOP - (count % PER_STOP),
  };
};

export const hasWalked = (id: string) => journey.value.steps.some((s) => s.id === id);

/** Count something as finished. Returns true the first time. */
export function walk(item: Pick<ContentItem, 'id' | 'module' | 'kind'> | { id: string; module: string; kind: string }): boolean {
  if (hasWalked(item.id)) return false;
  const steps = [...journey.value.steps, { id: item.id, module: item.module, kind: item.kind, at: Date.now() }];
  journey.set({ steps });
  if (steps.length % PER_STOP === 0 && !prefs.value.kids) arrival.set({ stop: where(steps.length).here, home: steps.length % (PER_STOP * ROAD.length) === 0 });
  return true;
}

export const accentOf = (module: string) => getModule(module)?.accent ?? '#ff7a00';

/** The trim under the header, for people who choose to wear their blanket. */
const applyThread = () => {
  const last = journey.value.steps.slice(-14);
  const root = document.documentElement.style;
  if (!prefs.value.wear || !last.length || prefs.value.kids) {
    root.setProperty('--thread-h', '0px');
    return;
  }
  const w = 100 / last.length;
  root.setProperty('--thread', `linear-gradient(90deg, ${last.map((s, i) => `${accentOf(s.module)} ${i * w}% ${(i + 1) * w}%`).join(', ')})`);
  root.setProperty('--thread-h', '4px');
};

export function startJourney() {
  applyThread();
  journey.subscribe(applyThread);
  prefs.subscribe(applyThread);
  playbackService.subscribe(({ show, currentTime, duration }) => {
    if (!show || show.isLive || !isFinite(duration) || duration <= 0 || currentTime / duration < 0.8 || hasWalked(show.id)) return;
    const item = content.published(show.id);
    if (item) walk(item);
  });
}

const WIDTH: Record<string, number> = { video: 10, audio: 8, article: 6, lesson: 7, recipe: 5 };

/** The visitor's own blanket as SVG text, so the page and the saved picture are the same drawing. */
export function koboSvg(steps = journey.value.steps): string {
  const { reached } = where(steps.length);
  const W = 600, H = 400, mid = W / 2, half = 78;
  const rect = (x: number, y: number, w: number, h: number, c: string, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${o}"/>`;
  let out = rect(0, 0, W, H, '#2a1420');
  // Upright stripes, newest nearest the middle, alternating left and right.
  let l = mid - half - 12, r = mid + half + 12;
  [...steps].reverse().slice(0, 60).forEach((s, i) => {
    const w = WIDTH[s.kind] ?? 4;
    const x = i % 2 ? (r += w + 5) - w : (l -= w + 5);
    if (x > 14 && x + w < W - 14) out += rect(x, 0, w, H, accentOf(s.module)) + rect(x + w / 2 - 0.75, 0, 1.5, H, '#fbe9d0', 0.55);
  });
  out += rect(mid - half, 0, half * 2, H, '#fbe9d0') + rect(mid - half + 6, 0, 4, H, '#7a2f14') + rect(mid + half - 10, 0, 4, H, '#7a2f14');
  // Ten diamonds, one for each district. They fill as the traveller arrives.
  ROAD.forEach((_, i) => {
    const x = mid + (i % 2 ? 31 : -31), y = 44 + Math.floor(i / 2) * 78;
    const d = (n: number) => `M${x} ${y - n}L${x + n} ${y}L${x} ${y + n}L${x - n} ${y}Z`;
    out += i < reached
      ? `<path d="${d(29)}" fill="#7a2f14"/><path d="${d(19)}" fill="#e8662a"/><path d="${d(9)}" fill="#f6c56b"/>`
      : `<path d="${d(28)}" fill="none" stroke="#7a2f14" stroke-width="1.5" stroke-dasharray="3 5" opacity=".55"/>`;
  });
  out += rect(0, 0, W, 9, '#7a2f14') + rect(0, H - 9, W, 9, '#7a2f14');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${out}</svg>`;
}
