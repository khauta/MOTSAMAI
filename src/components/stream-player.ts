import { LitElement, html, css, PropertyValues } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import videojs from 'video.js';
import 'videojs-contrib-dash';

@customElement('stream-player')
export class StreamPlayer extends LitElement {
    @property({ type: String }) src = '';
    @property({ type: String }) type = 'application/x-mpegURL'; // Default to HLS
    @property({ type: Object }) options = {};

    @query('video') videoElement!: HTMLVideoElement;

    private player: any;

    static styles = css`
    :host {
      display: block;
      width: 100%;
      height: 100%;
    }
    .video-js {
      width: 100%;
      height: 100%;
    }
  `;

    render() {
        return html`
      <div data-vjs-player>
        <video class="video-js vjs-big-play-centered" controls playsinline></video>
      </div>
    `;
    }

    updated(changedProperties: PropertyValues) {
        if (changedProperties.has('src') || changedProperties.has('type')) {
            if (!this.player) {
                this.initializePlayer();
            } else {
                if (this.src) {
                    this.player.src({ src: this.src, type: this.type });
                }
            }
        }
    }

    private initializePlayer() {
        if (!this.videoElement) return;

        this.player = videojs(this.videoElement, {
            ...this.options,
            controls: true,
            autoplay: false,
            preload: 'auto',
            sources: this.src ? [{ src: this.src, type: this.type }] : []
        }, () => {
            console.log('player is ready');
        });
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        if (this.player) {
            this.player.dispose();
            this.player = null;
        }
    }
}
