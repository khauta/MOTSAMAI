import { html, nothing } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { html as staticHtml, unsafeStatic } from 'lit/static-html.js';
import { MsElement } from './ui';
import { modules, matchModule, getModule, type ModuleManifest } from './platform/modules';
import { router } from './platform/router';
import { prefs } from './platform/prefs';
import { toast, type ToastType } from './platform/toast';
import { getPlaybackState, clearPlaybackState, type PlaybackState } from './utils/db';
import { playbackService } from './services/playback.service';
import { content } from './platform/content/repository';
import { playItem } from './platform/playback';

import './components/app-shell';
import './components/header-component';
import './components/sticky-player';
import './components/search-overlay';
import './components/resume-prompt';
import './components/pwa-install-prompt';
import './components/journey-card';
import { startJourney } from './platform/journey';

startJourney();

/** Composition root: picks the module for the URL and hosts what is shared by all of them. */
@customElement('app-root')
export class AppRoot extends MsElement {
  @state() private ready = '';
  @state() private failed = '';
  @state() private resume: PlaybackState | null = null;
  @state() private note: { message: string; type: ToastType } | null = null;
  @state() private playing = false;
  private noteTimer = 0;

  createRenderRoot() {
    return this;
  }

  protected onConnect() {
    const onToast = (e: Event) => {
      this.note = (e as CustomEvent).detail;
      clearTimeout(this.noteTimer);
      this.noteTimer = window.setTimeout(() => (this.note = null), 4500);
    };
    const mediaError = () => toast(this.t('This recording could not be loaded.', 'Khatiso ena ha ea khona ho buleha.'), 'error');
    window.addEventListener('show-toast', onToast);
    playbackService.addEventListener('media-error', mediaError);
    void this.open();
    this.offerResume();
    const shared = router.route.query.get('shared');
    if (shared && router.route.path !== '/device') router.go(`/device?shared=${encodeURIComponent(shared)}`);
    return [
      router.subscribe(() => void this.open()),
      prefs.subscribe(() => void this.open()),
      playbackService.subscribe((s) => {
        this.playing = !!s.show;
        document.documentElement.style.setProperty('--player-h', s.show ? '72px' : '0px');
        if (s.show) this.resume = null;
      }),
      () => window.removeEventListener('show-toast', onToast),
      () => playbackService.removeEventListener('media-error', mediaError),
    ];
  }

  private get module(): ModuleManifest | undefined {
    // While the children's lock is on, only Tsa-Bana and its videos open.
    const m = matchModule(router.route.path);
    if (prefs.value.kids && m?.id !== 'tsa-bana') return getModule('tsa-bana');
    return m;
  }

  protected updated() {
    const m = this.module;
    if (m) document.title = m.id === 'home' ? 'Motsamai' : `${this.t(m.name)} · Motsamai`;
  }

  private async open() {
    const m = this.module;
    if (prefs.value.kids && m && !router.route.path.startsWith(m.path)) {
      router.go(m.path);
      return;
    }
    this.failed = '';
    this.requestUpdate();
    if (!m) return;
    try {
      await m.load();
      this.ready = m.id;
    } catch (e) {
      console.error(`Module ${m.id} did not load`, e);
      this.failed = m.id;
    }
    this.requestUpdate();
  }

  private async offerResume() {
    try {
      const saved = await getPlaybackState();
      if (saved?.show && saved.currentTime > 10 && !playbackService.getState().show && !prefs.value.kids) this.resume = saved;
    } catch (e) {
      console.warn('No saved position could be read', e);
    }
  }

  private async onResume() {
    const saved = this.resume;
    this.resume = null;
    if (!saved) return;
    const item = content.published(saved.show.id);
    if (item) return playItem(item);
    try {
      let file = saved.file;
      const handle = saved.fileHandle as any;
      if (!file && handle && (await handle.requestPermission({ mode: 'read' })) === 'granted') file = await handle.getFile();
      if (!file) throw new Error('The file is no longer available');
      playbackService.play({ ...saved.show, audioUrl: URL.createObjectURL(file) });
      playbackService.seek(saved.currentTime);
    } catch {
      toast(this.t('That file is no longer available. Open it again from My files.', 'Faele eo ha e sa le teng.'), 'error');
      await clearPlaybackState();
    }
  }

  private view() {
    const m = this.module;
    if (!m) {
      return html`<div style="max-width:720px;margin:40px auto;padding:0 var(--page-x)">
        <ms-notice heading=${this.t('This path leads nowhere yet', 'Tsela ena ha e ise kae kapa kae')} text=${this.t('Even a good traveller takes a wrong turn.', 'Le motsamai ea hloahloa o a lahleha.')}>
          <a href="/" style="font-weight:700;text-decoration:underline;color:var(--primary-color)">${this.t('Back home', 'Khutlela lapeng')}</a></ms-notice></div>`;
    }
    if (this.failed === m.id) {
      return html`<div style="max-width:720px;margin:40px auto;padding:0 var(--page-x)">
        <ms-notice icon="alert" heading=${this.t('This section did not load', 'Karolo ena ha ea buleha')} text=${this.t('Your connection may have dropped.', 'Mohlomong marang-rang a khaohile.')}>
          <button @click=${() => location.reload()} style="min-height:44px;padding:0 20px;border-radius:99px;border:0;background:var(--primary-container);color:var(--ink);font:700 15px var(--font-display);cursor:pointer">${this.t('Try again', 'Leka hape')}</button></ms-notice></div>`;
    }
    // Views are custom elements, so an element not yet defined simply stays empty.
    const tag = unsafeStatic(m.element);
    return html`${m.id === 'home' ? nothing : html`<ms-masthead module=${m.id}></ms-masthead>`}
      ${this.ready === m.id || customElements.get(m.element) ? staticHtml`<${tag} .route=${router.route} .module=${m.id}></${tag}>` : html`<p role="status" class="visually-hidden">${this.t('Loading', 'E a buleha')}</p>`}`;
  }

  render() {
    return html`
      <app-shell>
        <div slot="header" style="display:contents"><header-component @open-search=${() => (this.querySelector('search-overlay') as any)?.open()}></header-component></div>
        ${prefs.value.previewNoteSeen ? nothing : html`
          <p style="margin:0;padding:10px var(--page-x);background:var(--surface-container-high);font-size:14px;display:flex;gap:12px;align-items:center;justify-content:space-between">
            <span>${this.t('Preview build. Stories, stations, scores and schedules are placeholders.', 'Ke mohlala. Litaba, liteishene, lintlha le mananeo ke tsa pontšo.')}</span>
            <button @click=${() => prefs.patch({ previewNoteSeen: true })} style="flex:none;min-height:36px;border:0;background:none;color:var(--primary-color);font:700 14px var(--font-body);cursor:pointer">${this.t('Got it', 'Ke utloile')}</button>
          </p>`}
        ${this.view()}
        <sticky-player slot="player" ?kids=${prefs.value.kids} ?hidden=${!this.playing}></sticky-player>
      </app-shell>
      ${this.resume ? html`<resume-prompt .showTitle=${this.resume.show.title} .timestamp=${this.resume.currentTime}
        @resume=${this.onResume} @dismiss=${() => { this.resume = null; void clearPlaybackState(); }}></resume-prompt>` : nothing}
      <search-overlay></search-overlay>
      <pwa-install-prompt></pwa-install-prompt>
      ${prefs.value.kids ? nothing : html`<journey-card></journey-card>`}
      <div aria-live="polite" style="position:fixed;z-index:1100;left:50%;transform:translateX(-50%);bottom:calc(var(--player-h) + 84px);width:max-content;max-width:min(92vw,460px)">
        ${this.note ? html`<p style="margin:0;padding:13px 18px;border-radius:var(--radius-lg);background:var(--on-surface);color:var(--surface-color);font-weight:600;font-size:15px;box-shadow:var(--shadow-xl);display:flex;gap:10px;align-items:center">
          <ms-icon name=${this.note.type === 'error' ? 'alert' : this.note.type === 'success' ? 'check' : 'radio'}></ms-icon>${this.note.message}</p>` : nothing}
      </div>`;
  }
}

if (import.meta.env.DEV) console.info('Modules:', modules.map((m) => m.id).join(', '));
