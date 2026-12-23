import { LitElement, css, svg, html, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';

/**
 * Artwork drawn from an id, so every item has a cover with no image download.
 * Three families, all from Lesotho: Litema wall patterns, Maluti ridgelines, blanket stripes.
 */
const PALETTES = [
  ['#7a2f14', '#e8662a', '#f6c56b', '#fbe9d0'],
  ['#143d4a', '#2f8f8a', '#f0b44c', '#f7ecd6'],
  ['#4a1c34', '#b5394f', '#f09a5b', '#fae3cf'],
  ['#23402b', '#5e8c4a', '#e6b93e', '#f5eed4'],
  ['#1f2f5c', '#4a6cb3', '#f28c4b', '#f4e8da'],
  ['#54290f', '#a8551f', '#5fa7a0', '#f8e6c9'],
];

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};
const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** One 40x40 quarter of a tile. Mirrored four ways, as Litema are. */
const quarters = [
  (a: string, b: string) => svg`<path d="M0 0Q40 0 40 40Q0 40 0 0Z" fill=${a}/><path d="M0 0Q22 4 26 26Q4 22 0 0Z" fill=${b}/>`,
  (a: string, b: string) => svg`<path d="M0 40L40 0V14L14 40Z" fill=${a}/><path d="M26 40L40 26V40Z" fill=${b}/><circle cx="9" cy="9" r="5" fill=${b}/>`,
  (a: string, b: string) => svg`<path d="M0 0H40A40 40 0 0 1 0 40Z" fill=${a}/><path d="M0 0H22A22 22 0 0 1 0 22Z" fill=${b}/><circle cx="34" cy="34" r="4" fill=${a}/>`,
  (a: string, b: string) => svg`<path d="M20 0L40 20L20 40L0 20Z" fill=${a}/><path d="M20 11L29 20L20 29L11 20Z" fill=${b}/>`,
  (a: string, b: string) => svg`<path d="M0 0L40 40H0Z" fill=${a}/><path d="M0 20L20 40H0Z" fill=${b}/><path d="M22 6H36V20Z" fill=${b}/>`,
];

@customElement('ms-art')
export class MsArt extends LitElement {
  @property() seed = '';
  @property() src = '';
  @property() variant: '' | 'litema' | 'maluti' | 'kobo' = '';

  static styles = css`
    :host { display: block; position: relative; overflow: hidden; background: var(--surface-container-high); }
    svg, img { position: absolute; inset: 0; width: 100%; height: 100%; display: block; object-fit: cover; }
  `;

  protected shouldUpdate(c: PropertyValues) {
    return c.size > 0;
  }

  render() {
    if (this.src) return html`<img src=${this.src} alt="" loading="lazy" decoding="async" />`;
    const h = hash(this.seed || 'motsamai');
    const r = rng(h);
    const p = PALETTES[h % PALETTES.length];
    const kind = this.variant || (['litema', 'maluti', 'maluti', 'kobo'] as const)[(h >>> 5) % 4];
    const body = kind === 'litema' ? this.litema(p, r) : kind === 'kobo' ? this.kobo(p, r) : this.maluti(p, r);
    return html`<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`;
  }

  private litema(p: string[], r: () => number) {
    const q = quarters[Math.floor(r() * quarters.length)];
    const flip = r() > 0.5;
    const tiles = [];
    for (let y = 0; y < 3; y++) {
      for (let x = 0; x < 4; x++) {
        const odd = (x + y) % 2 === 1;
        const [bg, a, b] = odd === flip ? [p[0], p[1], p[2]] : [p[1], p[0], p[3]];
        tiles.push(svg`<g transform=${`translate(${x * 80} ${y * 80 - 30})`}>
          <rect width="80.5" height="80.5" fill=${bg}/>
          ${['', 'matrix(-1 0 0 1 80 0)', 'matrix(1 0 0 -1 0 80)', 'matrix(-1 0 0 -1 80 80)'].map((m) => svg`<g transform=${m}>${q(a, b)}</g>`)}
        </g>`);
      }
    }
    return tiles;
  }

  private maluti(p: string[], r: () => number) {
    const ridge = (baseY: number, amp: number) => {
      let d = `M0 180V${baseY}`;
      let x = 0;
      while (x < 320) {
        const w = 26 + r() * 44;
        const flat = r() > 0.72; // table-topped, like Thaba-Bosiu
        const top = baseY - amp * (0.35 + r() * 0.65);
        d += flat ? `L${x + w * 0.35} ${top}H${x + w * 1.2}` : `L${x + w * 0.55} ${top}`;
        x += flat ? w * 1.5 : w;
        d += `L${x} ${baseY - r() * amp * 0.2}`;
      }
      return d + 'V180Z';
    };
    const night = r() > 0.6;
    const sx = 60 + r() * 200;
    return svg`
      <rect width="320" height="180" fill=${night ? p[0] : p[2]}/>
      <circle cx=${sx} cy=${54 + r() * 24} r=${night ? 15 : 30} fill=${p[3]}/>
      ${night ? null : svg`<rect y="96" width="320" height="84" fill=${p[1]} opacity=".35"/>`}
      <path d=${ridge(118, 58)} fill=${p[1]} opacity=".75"/>
      <path d=${ridge(142, 46)} fill=${p[1]}/>
      <path d=${ridge(168, 36)} fill=${night ? '#160c06' : p[0]}/>`;
  }

  private kobo(p: string[], r: () => number) {
    const q = quarters[Math.floor(r() * quarters.length)];
    const at = 70 + r() * 120;
    const stripes = [];
    for (let x = 0; x < 320; ) {
      const w = [4, 7, 12, 20][Math.floor(r() * 4)];
      stripes.push(svg`<rect x=${x} width=${w} height="180" fill=${p[1 + Math.floor(r() * 2)]} opacity=${r() > 0.5 ? 1 : 0.55}/>`);
      x += w + 9 + r() * 30;
    }
    return svg`<rect width="320" height="180" fill=${p[0]}/>${stripes}
      <rect x=${at} width="80" height="180" fill=${p[3]}/>
      ${[0, 1].map((i) => svg`<g transform=${`translate(${at} ${i * 90 + 5})`}>
        ${['', 'matrix(-1 0 0 1 80 0)', 'matrix(1 0 0 -1 0 80)', 'matrix(-1 0 0 -1 80 80)'].map((m) => svg`<g transform=${m}>${q(p[1], p[0])}</g>`)}</g>`)}`;
  }
}
