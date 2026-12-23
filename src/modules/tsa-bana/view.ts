import { html, css, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { MsElement, base, categoryName } from '../../ui';
import { content } from '../../platform/content/repository';
import { library } from '../../platform/library';
import { prefs } from '../../platform/prefs';
import { router, type Route } from '../../platform/router';
import type { LText } from '../../platform/types';
import { LESSONS } from './lessons';
import './litema-pairs';
import '../../ui/ms-riddle';
import { LILOTHO } from '../../platform/heritage';
import { walk } from '../../platform/journey';
import '../../ui/ms-stage';

const LEVELS: Array<{ id: string; name: LText; ages: LText }> = [
  { id: 'primary', name: { en: 'Primary', st: 'Sekolo sa mathomo' }, ages: { en: 'Grades 1 to 7', st: 'Lihlopha 1 ho isa 7' } },
  { id: 'junior', name: { en: 'Junior secondary', st: 'Sekolo se mahareng' }, ages: { en: 'Grades 8 and 9', st: 'Lihlopha 8 le 9' } },
  { id: 'senior', name: { en: 'Senior secondary', st: 'Sekolo se phahameng' }, ages: { en: 'Grades 10 and 11', st: 'Lihlopha 10 le 11' } },
];

@customElement('tsa-bana-view')
export class TsaBanaView extends MsElement {
  @property({ attribute: false }) route!: Route;
  @state() private level = 'primary';
  @state() private answers: Record<number, number> = {};
  @state() private exitSum: [number, number] | null = null;
  private lessonId = '';

  static styles = [base, css`
    .doors { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); }
    .doors a { position: relative; overflow: hidden; min-height: 210px; border-radius: 28px; padding: 20px; display: flex; align-items: flex-end; color: #fff; font: 800 30px/1.05 var(--font-display); }
    .doors ms-art { position: absolute; inset: 0; transition: transform .5s; }
    .doors a:hover ms-art { transform: scale(1.06) rotate(1deg); }
    .doors a::after { content: ''; position: absolute; inset: 30% 0 0; background: linear-gradient(transparent, rgba(10, 32, 20, .92)); }
    .doors span { position: relative; z-index: 1; }
    .doors small { display: block; font: 600 16px/1.4 var(--font-body); margin-top: 4px; }
    .lesson { max-width: 760px; display: grid; gap: 28px; }
    .lesson h1 { font-size: clamp(30px, 5vw, 46px); font-weight: 800; }
    .lesson > ms-art { aspect-ratio: 21 / 9; border-radius: 24px; }
    .steps { display: grid; gap: 14px; counter-reset: s; }
    .steps li { counter-increment: s; display: grid; grid-template-columns: 44px 1fr; gap: 16px; font-size: 18px; line-height: 1.6; background: var(--surface-container); border-radius: 20px; padding: 18px; }
    .steps li::before { content: counter(s); width: 44px; height: 44px; border-radius: 50%; background: #5fc27e; color: #0c2414; font: 800 20px/44px var(--font-display); text-align: center; }
    fieldset { border: 0; padding: 0; margin: 0 0 24px; }
    legend { font: 700 19px/1.4 var(--font-display); padding: 0; margin-bottom: 12px; }
    .opts { display: grid; gap: 8px; }
    .opts button { text-align: left; min-height: 50px; padding: 10px 18px; border-radius: 14px; border: 2px solid var(--outline-variant); background: none; font-size: 17px; font-weight: 600; display: flex; justify-content: space-between; align-items: center; }
    .opts button:not(:disabled):hover { border-color: #5fc27e; }
    .opts button:disabled { opacity: 1; cursor: default; }
    .opts .right { background: #1f5a37; border-color: #5fc27e; color: #fff; }
    .opts .wrong { border-color: var(--error-color); }
    .prose { max-width: 66ch; display: grid; gap: 14px; font-size: 17px; line-height: 1.65; }
    .prose h2 { margin-top: 14px; }
  `];

  protected willUpdate() {
    const id = this.route.rest[1] ?? '';
    if (id !== this.lessonId) {
      this.lessonId = id;
      this.answers = {};
    }
  }

  private answer(lesson: string, q: number, choice: number) {
    this.answers = { ...this.answers, [q]: choice };
    const quiz = LESSONS[lesson].quiz;
    if (Object.keys(this.answers).length === quiz.length) {
      const right = quiz.filter((x, i) => this.answers[i] === x.answer).length;
      const best = Math.max(right, library.value.quiz[lesson] ?? 0);
      library.patch({ quiz: { ...library.value.quiz, [lesson]: best } });
      walk({ id: lesson, module: 'tsa-bana', kind: 'lesson' });
    }
  }

  private lesson(id: string) {
    const item = content.published(id);
    const l = LESSONS[id];
    if (!item || !l) return html`<div class="page"><ms-notice icon="learn" heading=${this.t('That lesson is not ready', 'Thuto eo ha e so loke')}><a class="btn" href="/tsa-bana/learn">${this.t('All lessons', 'Lithuto tsohle')}</a></ms-notice></div>`;
    const done = Object.keys(this.answers).length === l.quiz.length;
    const right = l.quiz.filter((q, n) => this.answers[n] === q.answer).length;
    return html`<div class="page"><div class="lesson">
      <div><p class="muted">${this.t(categoryName(item.category))} · ${this.t(LEVELS.find((x) => x.id === item.tags?.[0])?.name)}</p><h1>${this.t(item.title)}</h1></div>
      <ms-art seed=${id}></ms-art>
      <ol class="steps">${l.steps.map((s) => html`<li><p>${this.t(s)}</p></li>`)}</ol>
      <section><h2 class="title" style="margin-bottom:18px">${this.t('Try it yourself', 'Leka u le mong')}</h2>
        ${l.quiz.map((q, n) => {
          const chosen = this.answers[n];
          return html`<fieldset><legend>${this.t(q.ask)}</legend><div class="opts">${q.options.map((o, k) => html`<button ?disabled=${chosen !== undefined} class=${chosen === undefined ? '' : k === q.answer ? 'right' : k === chosen ? 'wrong' : ''} @click=${() => this.answer(id, n, k)}>${o}${chosen !== undefined && k === q.answer ? html`<ms-icon name="check"></ms-icon>` : nothing}</button>`)}</div>
            <p role="status" style="margin-top:10px">${chosen === undefined ? nothing : html`<b>${chosen === q.answer ? this.t('Yes!', 'E!') : this.t('Not quite.', 'Che, leka hape.')}</b> ${this.t(q.why)}`}</p></fieldset>`;
        })}
        ${done ? html`<div class="row"><p style="font-size:19px"><b>${right} / ${l.quiz.length}</b></p><button class="btn" @click=${() => (this.answers = {})}>${this.t('Try again', 'Leka hape')}</button><a class="btn solid" href="/tsa-bana/learn">${this.t('Another lesson', 'Thuto e ’ngoe')}</a></div>` : nothing}
      </section></div>
      <ms-rail heading=${this.t('More to learn', 'Tse ling tsa ho ithuta')} .items=${content.query({ module: 'tsa-bana', exclude: id })}></ms-rail></div>`;
  }

  private learn() {
    const items = content.query({ module: 'tsa-bana' }).filter((i) => i.tags?.includes(this.level));
    return html`<div class="page"><div class="chips" role="group" aria-label=${this.t('School level', 'Boemo ba sekolo')}>${LEVELS.map((l) => html`<button class="chip" aria-pressed=${this.level === l.id} @click=${() => (this.level = l.id)}>${this.t(l.name)}</button>`)}</div>
      <p class="muted">${this.t(LEVELS.find((l) => l.id === this.level)!.ages)}</p>
      <div class="grid">${items.map((i) => html`<div><ms-card .item=${i}></ms-card>${library.value.quiz[i.id] !== undefined ? html`<p class="small" style="margin-top:6px"><span class="tag"><ms-icon name="star"></ms-icon>${this.t('Best', 'E ntle ka ho fetisisa')} ${library.value.quiz[i.id]} / ${LESSONS[i.id]?.quiz.length}</span></p>` : nothing}</div>`)}</div></div>`;
  }

  private lock() {
    prefs.patch({ kids: true });
    router.go('/tsa-bana');
  }

  private unlock(e: Event) {
    e.preventDefault();
    const input = this.renderRoot.querySelector<HTMLInputElement>('#sum')!;
    const [a, b] = this.exitSum!;
    if (Number(input.value) === a * b) {
      this.exitSum = null;
      prefs.patch({ kids: false });
    } else {
      input.value = '';
      this.exitSum = this.sum();
    }
  }

  private sum = (): [number, number] => [6 + Math.floor(Math.random() * 4), 12 + Math.floor(Math.random() * 7)];

  private parents() {
    return html`<div class="page"><div class="prose"><h1>${this.t('For parents and teachers', 'Bakeng sa batsoali le matichere')}</h1>
      <p>${this.t('Tsa-Bana works on a shared phone. Lessons are mostly text and drawings, so each one uses very little data.', 'Tsa-Bana e sebetsa mohaleng o arolelanoang. Lithuto li sebelisa data e nyane haholo.')}</p>
      <h2>${this.t('Children’s lock', 'Senotlolo sa bana')}</h2>
      <p>${this.t('Keeps this device inside Tsa-Bana. A grown-up answers a sum to leave. It keeps small hands from wandering; it is not a replacement for the parental controls on the phone.', 'E boloka mohala ka hare ho Tsa-Bana. Motho e moholo o araba palo ho tsoa. Ha e nke sebaka sa litaolo tsa mohala.')}</p>
      ${prefs.value.kids ? (this.exitSum ? html`<form class="row" @submit=${this.unlock}><label for="sum"><b>${this.exitSum[0]} × ${this.exitSum[1]} =</b></label><input id="sum" type="number" inputmode="numeric" required style="width:110px" /><button class="btn solid">${this.t('Unlock', 'Bula')}</button></form>`
          : html`<div><button class="btn" @click=${() => (this.exitSum = this.sum())}><ms-icon name="lock"></ms-icon>${this.t('Leave children’s lock', 'Tsoa senotlolong')}</button></div>`)
        : html`<div><button class="btn solid" @click=${this.lock}><ms-icon name="lock"></ms-icon>${this.t('Turn on children’s lock', 'Bulela senotlolo sa bana')}</button></div>`}
      <h2>${this.t('Privacy', 'Lekunutu')}</h2><p>${this.t('Quiz scores stay on this device. There are no accounts, comments or messages here.', 'Lintlha li lula mohaleng ona. Ha ho li-account, litlhaloso kapa melaetsa.')}</p></div></div>`;
  }

  render() {
    const [kind, id] = this.route.rest;
    const films = content.query({ kind: 'video', category: 'children' });
    switch (kind) {
      case 'learn': return this.learn();
      case 'lesson': return this.lesson(id);
      case 'lilotho': return html`<div class="page"><section><h1>${this.t('Riddles by the fire', 'Lilotho pel’a mollo')}</h1><p class="lead" style="margin-top:8px">${this.t('Basotho children have traded riddles after dark for generations. Read one aloud and let someone else guess.', 'Bana ba Basotho ba lothana mantsiboea ho tloha khale. Bala se seng ka lentsoe le phahameng, u re e mong a nahane.')}</p></section>
        <div class="grid" style="--g:1">${LILOTHO.map((_, n) => html`<section style="background:var(--surface-container);border-radius:24px;padding:22px"><ms-riddle .n=${n} from="tsa-bana"></ms-riddle></section>`)}</div></div>`;
      case 'play': return html`<div class="page"><section><h1>${this.t('Litema pairs', 'Lipara tsa Litema')}</h1><p class="lead" style="margin:8px 0 20px">${this.t('Turn two cards. Can you find walls that match?', 'Phetla likarete tse peli. Na u ka fumana marako a tšoanang?')}</p><litema-pairs></litema-pairs></section></div>`;
      case 'watch': {
        const film = films.find((f) => f.id === id) ?? films[0];
        return html`<div class="page">${film ? html`<ms-stage .item=${film}></ms-stage><div><h1>${this.t(film.title)}</h1><p class="lead">${this.t(film.summary)}</p></div>` : nothing}<ms-rail heading=${this.t('Watch', 'Shebella')} .items=${films}></ms-rail></div>`;
      }
      case 'parents': return this.parents();
      default: return html`<div class="page"><div class="doors">
        <a href="/tsa-bana/learn"><ms-art seed="learn-door" variant="kobo"></ms-art><span>${this.t('Learn', 'Ithute')}<small>${this.t('Maths, science, Sesotho and more', 'Lipalo, saense, Sesotho')}</small></span></a>
        <a href="/tsa-bana/play"><ms-art seed="play-doors" variant="litema"></ms-art><span>${this.t('Play', 'Bapala')}<small>${this.t('Find the matching walls', 'Fumana marako a tšoanang')}</small></span></a>
        <a href="/tsa-bana/watch"><ms-art seed="little-herder" variant="maluti"></ms-art><span>${this.t('Watch', 'Shebella')}<small>${this.t('Thabo and the Lost Lamb', 'Thabo le Konyana e Lahlehileng')}</small></span></a></div>
        <ms-rail heading=${this.t('Start here', 'Qala mona')} href="/tsa-bana/learn" .items=${content.query({ module: 'tsa-bana' })}></ms-rail></div>`;
    }
  }
}
