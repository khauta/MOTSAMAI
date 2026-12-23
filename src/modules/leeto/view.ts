import { html, css, svg, nothing } from 'lit';
import { customElement } from 'lit/decorators.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { MsElement, base } from '../../ui';
import { walkerPaths } from '../../ui/mark';
import { accentOf, journey, koboSvg, PER_STOP, ROAD, where } from '../../platform/journey';
import { getModule } from '../../platform/modules';
import { prefs } from '../../platform/prefs';
import { toast } from '../../platform/toast';

@customElement('leeto-view')
export class LeetoView extends MsElement {
  static styles = [base, css`
    .two { display: grid; gap: 36px; }
    @media (min-width: 900px) { .two { grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); align-items: start; } }
    .map { width: 100%; max-width: 520px; height: auto; display: block; overflow: visible; }
    .map text { font: 600 15px var(--font-body); fill: var(--on-surface); }
    .map .far { fill: var(--on-surface-variant); }
    .kobo svg { display: block; width: 100%; height: auto; border-radius: 6px; box-shadow: var(--shadow-xl); }
    .kobo .row { margin-top: 18px; }
    .key { display: flex; flex-wrap: wrap; gap: 6px 18px; margin-top: 18px; font-size: 14px; }
    .key i { display: inline-block; width: 6px; height: 16px; border-radius: 1px; margin-right: 7px; vertical-align: -3px; background: var(--a); }
    .stops { display: grid; gap: 14px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 270px), 1fr)); }
    .stops li { display: grid; grid-template-columns: 76px minmax(0, 1fr); gap: 14px; min-height: 84px; }
    .stops ms-art { height: 76px; border-radius: var(--radius-md); }
    .stops .blank { height: 76px; border-radius: var(--radius-md); border: 2px dashed var(--outline-variant); }
    .stops a:hover { text-decoration: underline; }
    .stops h3 { font-size: 18px; margin-bottom: 3px; }
  `];

  protected onConnect() {
    return [journey.subscribe(() => this.requestUpdate())];
  }

  /** Draw the blanket to a PNG here on the device, then share or save it. */
  private async picture() {
    try {
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(koboSvg());
      await img.decode();
      const canvas = Object.assign(document.createElement('canvas'), { width: 1200, height: 800 });
      canvas.getContext('2d')!.drawImage(img, 0, 0, 1200, 800);
      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'));
      if (!blob) throw new Error('No picture was made');
      const file = new File([blob], 'motsamai-kobo.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: this.t('My Motsamai blanket', 'Kobo ea ka ea Motsamai') });
        return;
      }
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: file.name });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
      toast(this.t('Blanket saved as a picture', 'Kobo e bolokiloe e le setšoantšo'), 'success');
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
      console.error('The blanket could not be drawn', e);
      toast(this.t('The picture could not be made.', 'Setšoantšo ha sea etsahala.'), 'error');
    }
  }

  private map() {
    const { here, next, reached, part } = where();
    const x = here.x + (next.x - here.x) * part, y = here.y + (next.y - here.y) * part;
    const road = 'M' + ROAD.map((s) => `${s.x} ${s.y}`).join('L') + 'Z';
    const walked = 'M' + ROAD.slice(0, reached).map((s) => `${s.x} ${s.y}`).join('L') + (reached === ROAD.length ? 'Z' : `L${x} ${y}`);
    return html`<svg class="map" viewBox="0 0 470 390" role="img" aria-label=${this.t(`You are at ${here.name}. Next is ${next.name}.`, `U ${here.name}. Ho latela ${next.name}.`)}>
      <path d=${road} fill="var(--surface-container)" stroke="var(--outline)" stroke-width="2.5" stroke-dasharray="2 8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d=${walked} fill="none" stroke="#ff7a00" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      ${ROAD.map((s, i) => svg`<path d=${`M${s.x} ${s.y - 10}l10 10l-10 10l-10 -10Z`} fill=${i < reached ? '#f6c56b' : 'var(--surface-color)'} stroke=${i < reached ? '#7a2f14' : 'var(--outline)'} stroke-width="2"/>
        <text class=${i < reached ? '' : 'far'} x=${i < 3 ? s.x - 17 : s.x + 17} y=${s.y + (i === 3 ? -4 : i < 3 ? -3 : 5)} text-anchor=${i < 3 ? 'end' : 'start'}>${s.name}</text>`)}
      <g transform=${`translate(${x - 20} ${y - 56}) scale(.096)`} color="#ff8a1f" fill="currentColor"><g transform="translate(-240 -285)">${walkerPaths}</g></g></svg>`;
  }

  render() {
    const { steps } = journey.value;
    const { next, reached, left } = where();
    const used = [...new Set(steps.map((s) => s.module))];
    return html`<div class="page">
      <p class="lead">${steps.length
        ? left === 1 ? this.t(`Finish one more thing and you reach ${next.name}.`, `Qeta ntho e le ’ngoe hape, u fihle ${next.name}.`) : this.t(`Finish ${left} more things and you reach ${next.name}.`, `Qeta lintho tse ${left} hape, u fihle ${next.name}.`)
        : this.t(`Read a story to the end, or finish an episode, a film, a lesson or a riddle. Every ${PER_STOP} take you to the next district, and each one weaves a stripe.`, `Bala pale ho fihlela qetellong, kapa u qete karolo, filimi, thuto kapa selotho. Tse ling le tse ling tse ${PER_STOP} li u isa setereking se latelang, ’me e ’ngoe le e ’ngoe e loha mola koboong.`)}</p>
      <div class="two">
        <section><h2 class="title" style="margin-bottom:16px">${this.t('The road', 'Tsela')}</h2>${this.map()}</section>
        <section class="kobo"><h2 class="title" style="margin-bottom:16px">${this.t('Your blanket', 'Kobo ea hau')}</h2>
          <div role="img" aria-label=${this.t(`A blanket with ${steps.length} stripes and ${reached} of 10 diamonds`, `Kobo e nang le mela e ${steps.length} le litaemane tse ${reached} ho tse 10`)}>${unsafeHTML(koboSvg(steps))}</div>
          ${steps.length ? html`<div class="key">${used.map((m) => html`<span><i style="--a:${accentOf(m)}"></i>${this.t(getModule(m)?.name)}</span>`)}</div>
            <div class="row"><button class="btn solid" @click=${this.picture}><ms-icon name="download"></ms-icon>${this.t('Save the picture', 'Boloka setšoantšo')}</button>
              <button class="btn" aria-pressed=${prefs.value.wear} @click=${() => prefs.patch({ wear: !prefs.value.wear })}>${prefs.value.wear ? this.t('Take it off', 'E hlobole') : this.t('Wear it', 'E apare')}</button></div>` : nothing}
          <p class="muted" style="margin-top:16px">${this.t('The stripes stand upright, the way a Basotho blanket is worn, as a sign of growth. No one else’s will look like yours. Rest as long as you like; nothing unravels.', 'Mela e eme, joalo ka ha kobo ea Basotho e aparoa, e le letšoao la khōlo. Ha ho motho e mong ea nang le e tšoanang le ea hau. Phomola kamoo u ratang; ha ho letho le qhalehang.')}</p></section></div>
      <section><h2 class="title" style="margin-bottom:18px">${this.t('Ten districts', 'Litereke tse leshome')}</h2>
        <ol class="stops">${ROAD.map((s, i) => i < reached
          ? html`<li><ms-art seed=${s.code} variant="litema"></ms-art><div><h3><a href="/maseru/${s.code}">${s.name}</a></h3><p class="small muted">${this.t(s.note)}</p></div></li>`
          : html`<li><div class="blank"></div><div><h3 class="muted">${s.name}</h3><p class="small muted">${this.t('Still ahead', 'E ntse e le pele')}</p></div></li>`)}</ol></section></div>`;
  }
}
