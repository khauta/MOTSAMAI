import { html, css, nothing } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { MsElement, base, bytes, categoryName } from '../../ui';
import { adapters } from '../../platform/storage';
import { fingerprint } from '../../platform/integrity';
import { can, session } from '../../platform/iam';
import { content } from '../../platform/content/repository';
import { DISTRICTS, COUNTRIES } from '../../platform/region';
import { toast } from '../../platform/toast';
import { s } from './st';
import type { ContentItem, GeoPolicy, IntegrityRecord, SourceRef } from '../../platform/types';

type Stage = 'details' | 'checking' | 'sending' | 'paused' | 'failed' | 'done';

interface Job {
  id: string;
  file: File;
  stage: Stage;
  progress: number;
  error?: string;
  duration?: number;
  integrity?: IntegrityRecord;
  title: string;
  titleSt: string;
  summary: string;
  category: string;
  adapter: string;
  source: string;
  exclusive: boolean;
  sound: boolean;
  visual: boolean;
  offline: boolean;
  scope: 'world' | 'lesotho' | 'pick';
  places: string[];
  abort?: AbortController;
}

const SOURCES: SourceRef[] = [
  { type: 'creator', id: 'creators', name: 'Motsamai Creators' },
  { type: 'newsroom', id: 'desk', name: 'Motsamai' },
  { type: 'radio-partner', id: 'mohokare-talk', name: 'Mohokare Talk' },
  { type: 'radio-partner', id: 'sekama-beats', name: 'Sekama Beats' },
  { type: 'radio-partner', id: 'naleli-gospel', name: 'Naleli Gospel' },
  { type: 'radio-partner', id: 'lekhalo-fm', name: 'Lekhalo FM' },
];
const VIDEO = ['documentary', 'drama', 'comedy', 'music', 'factual', 'sport', 'food', 'children', 'shorts'];
const AUDIO = ['talk', 'music', 'stories', 'faith', 'learning', 'business'];

const isVideo = (f: File) => f.type.startsWith('video/');

const lengthOf = (file: File) =>
  new Promise<number | undefined>((done) => {
    const el = document.createElement(isVideo(file) ? 'video' : 'audio');
    const url = URL.createObjectURL(file);
    const finish = (n?: number) => { clearTimeout(limit); URL.revokeObjectURL(url); done(n && isFinite(n) ? n : undefined); };
    const limit = setTimeout(finish, 8000);
    el.preload = 'metadata';
    el.onloadedmetadata = () => finish(el.duration);
    el.onerror = () => finish();
    el.src = url;
  });

/** Upload from a phone, laptop or desktop: choose, describe, set rights, send. */
@customElement('studio-upload')
export class StudioUpload extends MsElement {
  @state() private jobs: Job[] = [];
  @state() private over = false;

  static styles = [base, css`
    :host { display: grid; gap: 24px; }
    .drop { border: 2px dashed var(--outline); border-radius: var(--radius-xl); padding: 34px 20px; display: grid; justify-items: center; gap: 14px; text-align: center; }
    .drop.over { border-color: var(--primary-container); background: var(--surface-container); }
    .drop > ms-icon { font-size: 34px; color: var(--primary-container); }
    .job { display: grid; gap: 18px; }
    .job > header { display: flex; justify-content: space-between; gap: 14px; align-items: start; }
    .job h3 { overflow-wrap: anywhere; }
    .form { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr)); }
    fieldset { border: 0; padding: 0; margin: 0; min-width: 0; }
    legend { font-weight: 600; padding: 0; margin-bottom: 4px; }
    .places { display: flex; flex-wrap: wrap; gap: 2px 18px; margin-top: 4px; }
    progress { width: 100%; height: 10px; accent-color: var(--primary-container); }
    .err { color: var(--error-color); font-weight: 600; }
  `];

  protected onConnect() {
    const warn = (e: BeforeUnloadEvent) => { if (this.jobs.some((j) => j.stage === 'sending' || j.stage === 'checking')) e.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return [() => window.removeEventListener('beforeunload', warn), () => this.jobs.forEach((j) => j.abort?.abort())];
  }

  private patch(id: string, part: Partial<Job>) {
    this.jobs = this.jobs.map((j) => (j.id === id ? { ...j, ...part } : j));
  }

  private async add(files: FileList | File[] | null) {
    for (const file of [...(files ?? [])]) {
      if (!/^(audio|video)\//.test(file.type)) {
        toast(`${file.name} ${s('is not audio or video')}`, 'error');
        continue;
      }
      const id = 'up-' + crypto.randomUUID();
      const video = isVideo(file);
      this.jobs = [{
        id, file, stage: 'details', progress: 0, title: file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '), titleSt: '', summary: '',
        category: video ? 'documentary' : 'talk', adapter: adapters.find((a) => !a.unavailable())?.id ?? 'local',
        source: session.value.role === 'partner' ? 'lekhalo-fm' : 'creators', exclusive: false, sound: false, visual: video, offline: false, scope: 'world', places: [],
      }, ...this.jobs];
      void lengthOf(file).then((duration) => this.patch(id, { duration }));
    }
  }

  private geo(j: Job): GeoPolicy | undefined {
    if (j.scope === 'lesotho') return { allow: ['LS'] };
    return j.scope === 'pick' ? { allow: j.places } : undefined;
  }

  private async send(j: Job) {
    if (!j.title.trim()) return this.patch(j.id, { error: 'Add a title first.' });
    if (j.scope === 'pick' && !j.places.length) return this.patch(j.id, { error: 'Choose at least one place, or make it available everywhere.' });
    const abort = new AbortController();
    this.patch(j.id, { stage: 'checking', progress: 0, error: undefined, abort });
    try {
      const integrity = j.integrity ?? await fingerprint(j.file, (progress) => { abort.signal.throwIfAborted(); this.patch(j.id, { progress }); });
      this.patch(j.id, { integrity, stage: 'sending', progress: 0 });
      const adapter = adapters.find((a) => a.id === j.adapter)!;
      const stored = await adapter.upload({ file: j.file, uploadId: j.id, integrity, signal: abort.signal, onProgress: (sent) => this.patch(j.id, { progress: sent / Math.max(1, j.file.size) }) });
      const source = SOURCES.find((s) => s.id === j.source)!;
      const video = isVideo(j.file);
      const item: ContentItem = {
        id: j.id, module: video ? 'mplayer' : 'mamela', kind: video ? 'video' : 'audio', category: j.category,
        title: { en: j.title.trim(), st: j.titleSt.trim() || undefined }, summary: { en: j.summary.trim() || 'New on Motsamai.', st: j.summary.trim() ? undefined : 'E ncha ho Motsamai.' },
        duration: j.duration, publishedAt: Date.now(), source, media: { src: stored.ref, type: stored.type }, geo: this.geo(j),
        rights: { owner: source.name, exclusive: j.exclusive, offline: j.offline }, watermark: { sound: j.sound, visual: j.visual }, integrity, status: 'draft',
      };
      await content.save(item);
      this.patch(j.id, { stage: 'done', progress: 1 });
      toast(s('Saved as a draft in the Library'), 'success');
    } catch (e: any) {
      if (abort.signal.aborted) this.patch(j.id, { stage: 'paused' });
      else {
        console.error('Upload failed', e);
        this.patch(j.id, { stage: 'failed', error: e?.name === 'QuotaExceededError' ? 'This device is out of space. Free some, or choose another place to store it.' : 'The upload stopped. Your details are kept; try again.' });
      }
    }
  }

  private drop(j: Job) {
    j.abort?.abort();
    this.jobs = this.jobs.filter((x) => x.id !== j.id);
  }

  private form(j: Job) {
    const set = (part: Partial<Job>) => this.patch(j.id, { ...part, error: undefined });
    const val = (e: Event) => (e.target as HTMLInputElement).value;
    const checked = (e: Event) => (e.target as HTMLInputElement).checked;
    const rights = can('rights.manage');
    return html`
      <div class="form">
        <label class="field">${s('Title in English')}<input type="text" maxlength="200" .value=${j.title} @input=${(e: Event) => set({ title: val(e) })} /></label>
        <label class="field">${s('Title in Sesotho')}<input type="text" lang="st" maxlength="200" .value=${j.titleSt} @input=${(e: Event) => set({ titleSt: val(e) })} /></label>
        <label class="field">${s('Category')}<select @change=${(e: Event) => set({ category: val(e) })}>${(isVideo(j.file) ? VIDEO : AUDIO).map((c) => html`<option value=${c} ?selected=${c === j.category}>${this.t(categoryName(c))}</option>`)}</select></label>
        <label class="field">${s('Made by')}<select @change=${(e: Event) => set({ source: val(e) })}>${SOURCES.map((x) => html`<option value=${x.id} ?selected=${x.id === j.source}>${x.name}</option>`)}</select></label>
      </div>
      <label class="field">${s('What is it about?')}<textarea rows="2" maxlength="400" .value=${j.summary} @input=${(e: Event) => set({ summary: val(e) })}></textarea></label>
      <div class="form">
        <fieldset ?disabled=${!rights}><legend>${s('Where can people play it?')}</legend>
          ${([['world', 'Everywhere'], ['lesotho', 'Lesotho only'], ['pick', 'Chosen places']] as const).map(([v, n]) => html`<label class="check"><input type="radio" name="scope-${j.id}" .checked=${j.scope === v} @change=${() => set({ scope: v })} />${s(n)}</label>`)}
          ${j.scope === 'pick' ? html`<div class="places">${[...DISTRICTS, ...COUNTRIES.filter((c) => c.code !== 'XX')].map((p) => html`<label class="check"><input type="checkbox" .checked=${j.places.includes(p.code)} @change=${(e: Event) => set({ places: checked(e) ? [...j.places, p.code] : j.places.filter((x) => x !== p.code) })} />${this.t(p.name)}</label>`)}</div>` : nothing}
          ${rights ? nothing : html`<p class="muted small">${s('A rights manager sets this for your role.')}</p>`}</fieldset>
        <fieldset><legend>${s('Rights and labels')}</legend>
          <label class="check"><input type="checkbox" .checked=${j.exclusive} ?disabled=${!rights} @change=${(e: Event) => set({ exclusive: checked(e), sound: checked(e) || j.sound })} />${s('Only on Motsamai')}</label>
          <label class="check"><input type="checkbox" .checked=${j.sound} @change=${(e: Event) => set({ sound: checked(e) })} />${s('Open with the Motsamai whistle')}</label>
          ${isVideo(j.file) ? html`<label class="check"><input type="checkbox" .checked=${j.visual} @change=${(e: Event) => set({ visual: checked(e) })} />${s('Show the on-screen mark')}</label>` : nothing}
          <label class="check"><input type="checkbox" .checked=${j.offline} @change=${(e: Event) => set({ offline: checked(e) })} />${s('Allow downloads')}</label></fieldset>
        <fieldset><legend>${s('Store it in')}</legend>${adapters.map((a) => { const why = a.unavailable(); return html`<label class="check"><input type="radio" name="store-${j.id}" ?disabled=${!!why} .checked=${j.adapter === a.id} @change=${() => set({ adapter: a.id })} /><span>${s(a.name)}${why ? html` <span class="muted small">(${s('not connected')})</span>` : nothing}</span></label>`; })}</fieldset>
      </div>`;
  }

  render() {
    if (!can('content.upload')) return html`<ms-notice icon="lock" heading=${s('Your role cannot upload')} text=${s('Ask an administrator for the Creator or Editor role.')}></ms-notice>`;
    const pick = (attrs: { capture?: string; accept: string; label: string; icon: string; solid?: boolean }, id: string) => html`
      <button class="btn ${attrs.solid ? 'solid' : ''}" @click=${() => this.renderRoot.querySelector<HTMLInputElement>(`#${id}`)!.click()}><ms-icon name=${attrs.icon}></ms-icon>${s(attrs.label)}</button>
      <input id=${id} type="file" hidden ?multiple=${!attrs.capture} accept=${attrs.accept} capture=${attrs.capture ?? nothing} @change=${(e: Event) => { const i = e.target as HTMLInputElement; void this.add(i.files); i.value = ''; }} />`;
    return html`
      <div class="drop ${this.over ? 'over' : ''}" @dragover=${(e: DragEvent) => { e.preventDefault(); this.over = true; }} @dragleave=${() => (this.over = false)}
        @drop=${(e: DragEvent) => { e.preventDefault(); this.over = false; void this.add(e.dataTransfer?.files ?? null); }}>
        <ms-icon name="upload"></ms-icon><h2>${s('Bring in audio or video')}</h2><p class="muted">${s('Drop files here, choose them, or record straight from your phone.')}</p>
        <div class="row" style="justify-content:center">${pick({ accept: 'audio/*,video/*', label: 'Choose files', icon: 'folder', solid: true }, 'f-any')}${pick({ accept: 'video/*', capture: 'environment', label: 'Record video', icon: 'camera' }, 'f-cam')}${pick({ accept: 'audio/*', capture: 'user', label: 'Record sound', icon: 'mic' }, 'f-mic')}</div></div>
      ${this.jobs.map((j) => html`<section class="panel job" aria-label=${j.title}>
        <header><div><h3>${j.title || j.file.name}</h3><p class="muted small num">${j.file.name} · ${bytes(j.file.size)}${j.duration ? ` · ${Math.max(1, Math.round(j.duration / 60))} min` : ''}</p></div>
          <button class="btn icon sm" aria-label="${s('Remove')} ${j.title}" @click=${() => this.drop(j)}><ms-icon name="close"></ms-icon></button></header>
        ${j.stage === 'details' || j.stage === 'failed' || j.stage === 'paused' ? this.form(j) : nothing}
        ${j.stage === 'checking' || j.stage === 'sending' ? html`<div role="status"><p style="margin-bottom:8px">${j.stage === 'checking' ? s('Taking a fingerprint') : s('Sending')} · <span class="num">${Math.round(j.progress * 100)}%</span></p><progress max="1" .value=${j.progress}></progress></div><div><button class="btn sm" @click=${() => j.abort?.abort()}>${s('Pause')}</button></div>` : nothing}
        ${j.error ? html`<p class="err" role="alert">${s(j.error)}</p>` : nothing}
        ${j.stage === 'done' ? html`<div class="row"><span class="tag"><ms-icon name="check"></ms-icon>${s('Draft saved')}</span><span class="muted small num">${s('Fingerprint')} ${j.integrity?.root.slice(0, 16)}…</span><a class="btn sm" href="/studio/library">${s('Open Library')}</a></div>`
          : j.stage === 'checking' || j.stage === 'sending' ? nothing : html`<div><button class="btn solid" @click=${() => this.send(j)}>${s(j.stage === 'details' ? 'Upload' : j.stage === 'paused' ? 'Continue' : 'Try again')}</button></div>`}
      </section>`)}`;
  }
}
