import { html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { MsElement } from '../ui/base';
import type { FFmpeg } from '@ffmpeg/ffmpeg';
import { toast } from '../platform/toast';
import type { LText } from '../platform/types';

@customElement('local-importer')
export class LocalImporter extends MsElement {
  @state() file: File | null = null;
  @state() audioSrc: string = '';
  @state() isTranscoding: boolean = false;
  @state() status: LText | null = null;

  private ffmpeg: FFmpeg | null = null;

  static styles = css`
    :host {
      display: block;
      padding: 10px;
      border: 1px dashed #ccc;
      border-radius: 8px;
      text-align: center;
    }
    input[type="file"] {
      display: none;
    }
    label {
      cursor: pointer;
      color: blue;
      text-decoration: underline;
    }
    .status {
      margin-top: 10px;
      font-size: 0.9em;
      color: #666;
    }
    audio {
      width: 100%;
      margin-top: 10px;
    }
  `;

  /** The converter is large, so it is fetched only when a WMA file needs it. */
  private async engine(): Promise<FFmpeg> {
    if (!this.ffmpeg) {
      const { FFmpeg } = await import('@ffmpeg/ffmpeg');
      const engine = new FFmpeg();
      await engine.load();
      this.ffmpeg = engine;
    }
    return this.ffmpeg;
  }

  async openFile() {
    try {
      // @ts-ignore - File System Access API
      if (window.showOpenFilePicker) {
        // @ts-ignore
        const [handle] = await window.showOpenFilePicker({
          types: [{
            description: 'Audio and video',
            accept: {
              'audio/*': ['.mp3', '.wav', '.ogg', '.wma'],
              'video/*': ['.mp4', '.webm']
            }
          }],
          multiple: false
        });

        const file = await handle.getFile();
        this.file = file;
        this.status = { en: `Selected: ${this.file?.name}`, st: `E khethiloe: ${this.file?.name}` };

        if (this.file?.name.endsWith('.wma')) {
          await this.transcode(this.file, handle);
        } else {
          this.audioSrc = URL.createObjectURL(this.file!);
            this._emitFileLoaded(this.audioSrc, this.file!.name, this.file!.type, handle, this.file);
        }

      } else {
        // Fallback
        this.shadowRoot?.querySelector('input')?.click();
      }
    } catch (e) {
      if ((e as any).name !== 'AbortError') {
        console.error('File selection failed', e);
        this.status = { en: 'That file could not be opened', st: 'Faele eo ha ea buleha' };
      }
    }
  }

  async handleFileChange(e: Event) {
    const input = e.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.file = input.files[0];
      this.status = { en: `Selected: ${this.file.name}`, st: `E khethiloe: ${this.file.name}` };

      if (this.file.name.endsWith('.wma')) {
        await this.transcode(this.file);
      } else {
        this.audioSrc = URL.createObjectURL(this.file);
        this._emitFileLoaded(this.audioSrc, this.file.name, this.file.type, null, this.file);
      }
    }
  }

  async transcode(file: File, handle: any | null = null) {
    this.isTranscoding = true;
    this.status = { en: 'Converting WMA to MP3', st: 'Ho fetoloa WMA ho ea ho MP3' };

    try {
      toast(this.t('Converting this file. It can take a minute.', 'Faele ena ea fetoloa. E ka nka motsotso.'));
      const ffmpeg = await this.engine();
      await ffmpeg.writeFile('input.wma', new Uint8Array(await file.arrayBuffer()));
      await ffmpeg.exec(['-i', 'input.wma', 'output.mp3']);
      const data = await ffmpeg.readFile('output.mp3');

      const blob = new Blob([data as any], { type: 'audio/mp3' });
      this.audioSrc = URL.createObjectURL(blob);
      this.status = { en: 'Ready to play', st: 'E lokile ho bapaloa' };
      // Note: We pass the MP3 blob as 'file' here if we want to store it, but originally it was WMA.
      // Ideally we store the converted MP3 blob as the "file" to resume?
      // Or we can construct a File from the blob.
      const mp3File = new File([blob], file.name.replace('.wma', '.mp3'), { type: 'audio/mp3' });
      this._emitFileLoaded(this.audioSrc, file.name, 'audio/mp3', handle, mp3File);
    } catch (e) {
      console.error('Transcoding failed', e);
      this.status = { en: 'That file could not be converted', st: 'Faele eo ha ea fetoleha' };
      toast(this.t('That file could not be converted.', 'Faele eo ha ea fetoleha.'), 'error');
    } finally {
      this.isTranscoding = false;
    }
  }

  private _emitFileLoaded(url: string, title: string, type: string, handle: any | null = null, file: File | null = null) {
    this.dispatchEvent(new CustomEvent('file-loaded', {
      detail: { url, title, type, handle, file },
      bubbles: true,
      composed: true
    }));
  }

  render() {
    return html`
      <div>
        <input type="file" id="fileInput" accept="audio/*,video/*,.wma" @change=${this.handleFileChange}>
        <label for="fileInput">${this.t('Choose a file from this device (WMA works too)', 'Khetha faele sesebelisoeng sena (le WMA ea sebetsa)')}</label>
      </div>
      ${this.status ? html`<div class="status">${this.t(this.status)}</div>` : ''}
      ${this.isTranscoding ? html`<div>${this.t('Working', 'Ho ntse ho sebetsoa')}</div>` : ''}
      ${this.audioSrc ? html`<audio controls src=${this.audioSrc}></audio>` : ''}
    `;
  }
}
