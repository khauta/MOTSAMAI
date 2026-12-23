import { html, css, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MsElement } from './base';
import { base } from './styles';
import { ago, categoryName } from './format';
import { content } from '../platform/content/repository';
import { accentOf, hasWalked, journey, walk } from '../platform/journey';
import type { ContentItem, LText } from '../platform/types';
import './ms-actions';
import './ms-card';
import './ms-notice';
import '../components/live-feed';

const HOLDING: LText[] = [
  { en: 'This page is holding space for a story from the desk. The headline, picture and layout are real; the reporting arrives when the newsroom does.', st: 'Leqephe lena le bolokile sebaka sa pale. Sehlooho le moralo li teng; litaba li tla tla le boraliphatlalatso.' },
  { en: 'A Motsamai story opens with what happened and who it touches. It then slows down: how we know, what is still unclear, and what a reader in Maseru, Mokhotlong or Quthing could do next.', st: 'Pale ea Motsamai e qala ka se etsahetseng le ba amehang. Ebe re hlalosa kamoo re tsebang kateng, le seo ’mali a ka se etsang.' },
  { en: 'Editors can add pictures, sound clips and short video between paragraphs, and publish in Sesotho, English or both from the Studio.', st: 'Bahlophisi ba ka kenya litšoantšo, lentsoe le livideo, ’me ba phatlalatsa ka Sesotho, Senyesemane kapa ka bobeli.' },
];

/** The reading page shared by every module that publishes stories. */
@customElement('ms-article')
export class MsArticle extends MsElement {
  @property() slug = '';

  static styles = [base, css`
    article { display: grid; gap: 20px; max-width: 760px; }
    h1 { font-size: clamp(30px, 5vw, 46px); font-weight: 800; }
    ms-art { aspect-ratio: 16 / 9; border-radius: var(--radius-xl); }
    .copy { display: grid; gap: 18px; font-size: 18px; line-height: 1.7; max-width: 66ch; }
    .end { display: flex; align-items: center; gap: 12px; min-height: 28px; font-weight: 600; }
    .end i { width: 0; height: 5px; border-radius: 3px; background: var(--a); }
    .end.on i { width: 72px; transition: width .8s ease; }
    aside { display: grid; grid-template-columns: minmax(0, 1fr); gap: 28px; }
    aside ul { display: grid; gap: 18px; }
    aside h2 { font-size: 20px; margin-bottom: 14px; }
  `];

  private seen?: IntersectionObserver;
  private wait = 0;
  private since = 0;

  protected onConnect() {
    return [journey.subscribe(() => this.requestUpdate()), () => this.seen?.disconnect(), () => clearTimeout(this.wait)];
  }

  /** A story counts once its last line has been on screen, and not in the first few seconds. */
  protected updated(c: Map<string, unknown>) {
    if (!c.has('slug') && this.seen) return;
    this.seen?.disconnect();
    clearTimeout(this.wait);
    this.since = Date.now();
    const end = this.renderRoot.querySelector('.end');
    const item = content.published(this.slug);
    if (!end || !item || hasWalked(item.id)) return;
    this.seen = new IntersectionObserver(([e]) => {
      clearTimeout(this.wait);
      if (e.isIntersecting) this.wait = window.setTimeout(() => { this.seen?.disconnect(); walk(item); }, Math.max(600, 5000 - (Date.now() - this.since)));
    });
    this.seen.observe(end);
  }

  render() {
    const i: ContentItem | undefined = content.published(this.slug);
    if (!i) {
      return html`<div class="page"><ms-notice heading=${this.t('We cannot find that story', 'Ha re fumane pale eo')} text=${this.t('It may have been moved or taken down.', 'E ka ’na ea be e tlositsoe.')}><a class="btn" href="/litaba">${this.t('Go to News', 'Ea ho Litaba')}</a></ms-notice></div>`;
    }
    const more = content.query({ module: i.module, kind: 'article', exclude: i.id, limit: 4 });
    return html`<div class="page"><ms-gate .item=${i}><div class="split">
      <article>
        <p class="muted">${this.t(categoryName(i.category))} · ${ago(i.publishedAt, this.locale)} · ${i.source.name}</p>
        <h1>${this.t(i.title)}</h1>
        <p class="lead">${this.t(i.summary)}</p>
        <ms-art .seed=${i.id} .src=${i.image ?? ''}></ms-art>
        <ms-actions .item=${i}></ms-actions>
        <div class="copy">${(i.body?.length ? i.body : i.placeholder ? HOLDING : []).map((p) => html`<p>${this.t(p)}</p>`)}</div>
        <p class="end ${hasWalked(i.id) ? 'on' : ''}" style="--a:${accentOf(i.module)}" role="status"><i></i>${hasWalked(i.id) ? html`<a href="/leeto">${this.t('A stripe joined your blanket', 'Mola o mocha koboong ea hau')}</a>` : ''}</p>
      </article>
      <aside>
        ${more.length ? html`<section><h2>${this.t('More like this', 'Tse ling tse tšoanang')}</h2><ul>${more.map((m) => html`<li><ms-card look="row" .item=${m}></ms-card></li>`)}</ul></section>` : nothing}
        <live-feed max="4"></live-feed>
      </aside>
    </div></ms-gate></div>`;
  }
}
