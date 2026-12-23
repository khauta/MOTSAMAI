import { html, css, nothing } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { MsElement, base } from '../../ui';
import { LILOTHO, MAELE, today } from '../../platform/heritage';
import { content } from '../../platform/content/repository';
import { availability } from '../../platform/region';
import { hasWalked, walk } from '../../platform/journey';
import { playMix } from '../../platform/queue';
import { share } from '../../platform/toast';
import type { ContentItem, LText } from '../../platform/types';
import '../../ui/ms-riddle';

const TIMES: Array<{ min: number; icon: string; name: LText }> = [
  { min: 5, icon: 'fire', name: { en: 'Until the kettle boils', st: 'Ho fihlela ketlele e bela' } },
  { min: 25, icon: 'pin', name: { en: 'A taxi ride', st: 'Leeto la tekesi' } },
  { min: 60, icon: 'travel', name: { en: 'The long road', st: 'Tsela e telele' } },
];
const READ = 3;
const minutesOf = (i: ContentItem) => (i.kind === 'article' ? READ : Math.max(1, Math.round((i.duration ?? 0) / 60)));

/** One proverb, one riddle, and a mix that fits the time someone has. Changes at midnight in Maseru. */
@customElement('home-today')
export class HomeToday extends MsElement {
  @state() private told = false;
  @state() private time = 0;
  @state() private turn = 0;

  static styles = [base, css`
    :host { display: grid; gap: 18px; grid-template-columns: minmax(0, 1fr); }
    @media (min-width: 760px) { :host { grid-template-columns: 1fr 1fr; } }
    .mix .chip { display: inline-flex; align-items: center; gap: 8px; }
    section { border-radius: var(--radius-xl); padding: 22px; background: var(--surface-container); display: flex; flex-direction: column; min-width: 0; }
    h2 { font: 700 15px/1.3 var(--font-body); letter-spacing: 0; color: var(--on-surface-variant); margin-bottom: 12px; }
    /* A blanket hem: thick band, thin pinstripe. */
    .word { background: linear-gradient(90deg, #e8662a 0 10px, transparent 10px 14px, #f6c56b 14px 16px, transparent 16px) #4a1c34; padding-left: 38px; color: #fbe9d0; }
    .word h2 { color: #f0c9a8; }
    .word .st { font: 800 25px/1.25 var(--font-display); text-wrap: balance; }
    .word .means { margin-top: 12px; line-height: 1.5; }
    .word .row { margin-top: auto; padding-top: 18px; }
    .word .btn { border-color: #a8707a; }
    .mix { grid-column: 1 / -1; }
    .mix h2 { font: 700 21px/1.2 var(--font-display); color: var(--on-surface); }
    .mix ol { display: grid; gap: 16px 24px; margin: 20px 0; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); }
  `];

  private mix(): ContentItem[] {
    const seed = today() * 31 + this.turn * 7 + this.time;
    const order = (i: ContentItem) => [...i.id].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), seed) >>> 0;
    const pool = content.query({ kind: ['audio', 'article', 'video'] })
      .filter((i) => availability(i).ok && !hasWalked(i.id) && i.category !== 'children' && !i.guidance)
      .sort((a, b) => order(a) - order(b));
    const out: ContentItem[] = [];
    let left = this.time;
    // Something to hear or watch first, then stories in the time that remains.
    for (const kind of [false, true]) {
      for (const i of pool) {
        const m = minutesOf(i);
        if ((i.kind === 'article') !== kind || m > left || out.length >= 4) continue;
        out.push(i);
        left -= m;
      }
    }
    return out;
  }

  private tell(id: string) {
    this.told = true;
    walk({ id, module: 'setso', kind: 'proverb' });
  }

  render() {
    const day = today();
    const w = MAELE[day % MAELE.length];
    const list = this.time ? this.mix() : [];
    const sound = list.filter((i) => i.kind === 'audio');
    return html`
      <section class="word"><h2>${this.t('Proverb of the day', 'Maele a letsatsi')}</h2><p class="st" lang="st">${w.st}</p>
        ${this.told ? html`<p class="means">${this.t(w.means)}</p>` : nothing}
        <div class="row">${this.told ? nothing : html`<button class="btn sm" @click=${() => this.tell(`leele-${day % MAELE.length}`)}>${this.t('What does it mean?', 'Le bolela’ng?')}</button>`}
          <button class="btn sm" @click=${() => share(`“${w.st}” ${this.t(w.means)}`, location.origin)}><ms-icon name="share"></ms-icon>${this.t('Share', 'Arolelana')}</button></div></section>
      <section><h2>${this.t('Selotho, a riddle', 'Selotho sa letsatsi')}</h2><ms-riddle .n=${day % LILOTHO.length}></ms-riddle>
        <p style="margin-top:auto"><a class="small" style="font-weight:600;color:var(--primary-color)" href="/tsa-bana/lilotho">${this.t('More riddles', 'Lilotho tse ling')}</a></p></section>
      <section class="mix"><h2>${this.t('How long do you have?', 'U na le nako e kae?')}</h2>
        <div class="chips" role="group" aria-label=${this.t('Time', 'Nako')}>${TIMES.map((x) => html`<button class="chip" aria-pressed=${this.time === x.min} @click=${() => { this.time = this.time === x.min ? 0 : x.min; this.turn = 0; }}><ms-icon name=${x.icon}></ms-icon> ${this.t(x.name)} · ${x.min} min</button>`)}</div>
        ${this.time ? list.length ? html`<ol>${list.map((i) => html`<li><ms-card look="row" .item=${i}></ms-card></li>`)}</ol>
          <div class="row">${sound.length ? html`<button class="btn solid" @click=${() => playMix(sound.map((i) => i.id))}><ms-icon name="play" fill></ms-icon>${this.t('Play the sound', 'Bapala molumo')}</button>` : nothing}
            <button class="btn" @click=${() => (this.turn += 1)}>${this.t('Another mix', 'Motsoako o mong')}</button><span class="muted small" role="status">${this.t(`About ${list.reduce((n, i) => n + minutesOf(i), 0)} min in all`, `Hoo e ka bang metsotso e ${list.reduce((n, i) => n + minutesOf(i), 0)}`)}</span></div>`
          : html`<p class="muted" style="margin-top:18px">${this.t('You have finished everything that fits. Try a longer road.', 'U qetile tsohle tse lekanang nako eo. Leka tsela e telele.')}</p>` : nothing}</section>`;
  }
}
