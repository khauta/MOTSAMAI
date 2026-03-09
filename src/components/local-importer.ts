import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile } from '@ffmpeg/util';

@customElement('local-importer')
export class LocalImporter extends LitElement {
  @state() file: File | null = null;
  @state() audioSrc: string = '';
  @state() isTranscoding: boolean = false;
  @state() status: string = '';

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

  async connectedCallback() {
    super.connectedCallback();
    this.ffmpeg = new FFmpeg();
    try {
      await this.ffmpeg.load();
      console.log('FFmpeg loaded');
    } catch (e) {
      console.error('Failed to load FFmpeg', e);
      this.status = 'Failed to load transcoding engine (SharedArrayBuffer support required)';
    }
  }

  async openFile() {
    try {
      // @ts-ignore - File System Access API
      if (window.showOpenFilePicker) {
        // @ts-ignore
        const [handle] = await window.showOpenFilePicker({
          types: [{
            description: 'Audio Files',
            accept: {
              'audio/*': ['.mp3', '.wav', '.ogg', '.wma'],
              'video/*': ['.mp4', '.webm']
            }
          }],
          multiple: false
        });

        const file = await handle.getFile();
        console.log('LocalImporter: Got file handle', handle);
        this.file = file;
        this.status = `Selected: ${this.file?.name}`;

        if (this.file?.name.endsWith('.wma')) {
          await this.transcode(this.file, handle);
        } else {
          this.audioSrc = URL.createObjectURL(this.file!);
          console.log('LocalImporter: Emitting file loaded with handle');
          this._emitFileLoaded(this.audioSrc, this.file!.name, this.file!.type, handle, this.file);
        }

      } else {
        // Fallback
        this.shadowRoot?.querySelector('input')?.click();
      }
    } catch (e) {
      if ((e as any).name !== 'AbortError') {
        console.error('File selection failed', e);
        this.status = 'Failed to select file';
      }
    }
  }

  async handleFileChange(e: Event) {
    const input = e.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.file = input.files[0];
      this.status = `Selected: ${this.file.name}`;

      if (this.file.name.endsWith('.wma')) {
        await this.transcode(this.file);
      } else {
        this.audioSrc = URL.createObjectURL(this.file);
        this._emitFileLoaded(this.audioSrc, this.file.name, this.file.type, null, this.file);
      }
    }
  }

  async transcode(file: File, handle: any | null = null) {
    if (!this.ffmpeg) return;

    this.isTranscoding = true;
    this.status = 'Transcoding WMA to MP3...';

    try {
      await this.ffmpeg.writeFile('input.wma', await fetchFile(file));
      await this.ffmpeg.exec(['-i', 'input.wma', 'output.mp3']);
      const data = await this.ffmpeg.readFile('output.mp3');

      const blob = new Blob([data as any], { type: 'audio/mp3' });
      this.audioSrc = URL.createObjectURL(blob);
      this.status = 'Transcoding complete';
      // Note: We pass the MP3 blob as 'file' here if we want to store it, but originally it was WMA.
      // Ideally we store the converted MP3 blob as the "file" to resume?
      // Or we can construct a File from the blob.
      const mp3File = new File([blob], file.name.replace('.wma', '.mp3'), { type: 'audio/mp3' });
      this._emitFileLoaded(this.audioSrc, file.name, 'audio/mp3', handle, mp3File);
    } catch (e) {
      console.error('Transcoding failed', e);
      this.status = 'Transcoding failed';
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
        <input type="file" id="fileInput" accept="audio/*, .wma" @change=${this.handleFileChange}>
        <label for="fileInput">Click to select a local file (WMA supported)</label>
      </div>
      ${this.status ? html`<div class="status">${this.status}</div>` : ''}
      ${this.isTranscoding ? html`<div>Processing...</div>` : ''}
      ${this.audioSrc ? html`<audio controls src=${this.audioSrc}></audio>` : ''}
    `;
  }
}
