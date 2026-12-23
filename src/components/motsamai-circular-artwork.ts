import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import './sound-visualizer';

@customElement('motsamai-circular-artwork')
export class MotsamaiCircularArtwork extends LitElement {
  @property({ type: String }) imageUrl = '';
  @property({ type: String }) altText = 'Station Artwork';
  @property({ type: Boolean }) isPlaying = false;
  @property({ type: Object }) analyser: AnalyserNode | null = null;

  static styles = css`
    :host {
      display: block;
      width: 100%;
      max-width: 320px;
      margin: 0 auto;
    }

    .circle-container {
      width: 100%;
      aspect-ratio: 1 / 1;
      border-radius: 50%;
      position: relative;
      overflow: hidden;
      box-shadow: 0 12px 36px rgba(0, 0, 0, 0.25);
      border: 6px solid rgba(255, 255, 255, 0.15);
      background-color: #081c38;
      transition: border-color 0.4s ease-in-out, transform 0.4s ease-in-out;
    }

    .circle-container.playing {
      border-color: rgba(255, 85, 0, 0.6);
      transform: scale(1.02);
      animation: pulse-border 2.5s infinite alternate ease-in-out;
    }

    .artwork-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.8s ease-in-out;
    }

    .circle-container.playing .artwork-img {
      transform: scale(1.05);
    }

    .badge-logo {
      position: absolute;
      bottom: 5%;
      right: 5%;
      width: 50px;
      height: 50px;
      background-color: #000000;
      color: #ffffff;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 900;
      font-size: 16px;
      border: 3px solid #ffffff;
      box-shadow: 0 4px 10px rgba(0,0,0,0.3);
      z-index: 10;
    }

    .visualizer-box {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 33%;
      z-index: 5;
      background: linear-gradient(to top, rgba(8, 28, 56, 0.8) 0%, rgba(8, 28, 56, 0) 100%);
      opacity: 0.7;
    }

    @keyframes pulse-border {
      0% {
        box-shadow: 0 12px 36px rgba(0, 0, 0, 0.25), 0 0 0 0px rgba(255, 85, 0, 0.2);
      }
      100% {
        box-shadow: 0 12px 36px rgba(0, 0, 0, 0.25), 0 0 0 16px rgba(255, 85, 0, 0.4);
      }
    }
  `;

  render() {
    return html`
      <div class="circle-container ${this.isPlaying ? 'playing' : ''}">
        <img 
          class="artwork-img" 
          src="${ifDefined(this.imageUrl)}" 
          alt="${this.altText}"
          loading="lazy"
        />
        
        <div class="visualizer-box">
          <sound-visualizer .analyser=${this.analyser} .isPlaying=${this.isPlaying}></sound-visualizer>
        </div>

        <div class="badge-logo" aria-hidden="true">
          M
        </div>
      </div>
    `;
  }
}
