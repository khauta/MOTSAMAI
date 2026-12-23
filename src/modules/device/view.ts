import { html, css, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { MsElement, base } from '../../ui';
import { playbackService } from '../../services/playback.service';
import type { Route } from '../../platform/router';
import type { RadioShow } from '../../types';
import { toast } from '../../platform/toast';
import type { LocalImporter } from '../../components/local-importer';
import '../../components/live-player';
import '../../components/local-importer';

/** Plays files from the device and opens one-hour shared links. Builds on the original player. */
@customElement('device-view')
export class DeviceView extends MsElement {
  @property({ attribute: false }) route!: Route;
  @state() private show: RadioShow | null = null;
  private opened = '';

  static styles = [base, css`local-importer { display: none; }`];

  protected onConnect() {
    const current = playbackService.getState().show;
    if (current?.isLocal || current?.isShared) this.show = current;
    return [];
  }

  protected willUpdate() {
    const id = this.route.query.get('shared');
    if (id && id !== this.opened) {
      this.opened = id;
      void this.openShared(id);
    }
  }

  private async openShared(id: string) {
    const { fetchSharedTrack } = await import('../../services/api');
    const track = await fetchSharedTrack(id);
    if (!track) {
      toast(this.t('That shared link has ended or is not valid.', 'Kamano eo e felile kapa ha ea nepahala.'), 'error');
      return;
    }
    this.start({ id: 'shared_' + track.id, title: track.title, description: this.t('Shared with you', 'E arolelanoe le uena'), startTime: '', endTime: '', imageUrl: '', audioUrl: track.downloadUrl, mediaType: track.mediaType, isShared: true, expiresAt: track.expiresAt, shareId: track.id });
  }

  private start(show: RadioShow) {
    this.show = show;
    playbackService.play(show);
  }

  private onFile(e: CustomEvent) {
    const { url, title, type, file } = e.detail;
    this.start({ id: `local-${title}`, title, description: this.t('From this device', 'Ho tsoa mohaleng ona'), startTime: '', endTime: '', imageUrl: '', audioUrl: url, mediaType: String(type).startsWith('video') ? 'video' : 'audio', isLocal: true, file: file || undefined });
  }

  render() {
    return html`<div class="page">
      <div class="row"><button class="btn solid" @click=${() => (this.renderRoot.querySelector('local-importer') as LocalImporter).openFile()}><ms-icon name="folder"></ms-icon>${this.t('Open a file', 'Bula faele')}</button>
        <p class="muted">${this.t('It plays from your device. Nothing is uploaded unless you choose to share it.', 'E bapala mohaleng oa hau. Ha ho letho le romeloang ntle le tumello ea hau.')}</p></div>
      <local-importer @file-loaded=${this.onFile}></local-importer>
      ${this.show ? html`<live-player .show=${this.show}></live-player>` : nothing}</div>`;
  }
}
