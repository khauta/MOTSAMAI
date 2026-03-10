import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { AlignJustify, Pause, Play, ChevronRight, FolderOpen, Menu, Calendar } from 'lucide/dist/esm/lucide/src/lucide';
import { renderIcon } from '../utils/lucide-icon';
import { RadioShow } from '../types';
import videojs from 'video.js';
import 'videojs-contrib-dash';
// @ts-ignore
import type { Player } from 'video.js';

import './sound-visualizer';

@customElement('live-player')
export class LivePlayer extends LitElement {
  @property({ type: Object }) show?: RadioShow;
  @property({ type: Boolean }) isPlaying = false;
  @property({ type: Number }) currentTime = 0;
  @property({ type: Number }) duration = 0;
  @property({ type: Object }) analyser: AnalyserNode | null = null;

  static styles = css`
    :host {
      display: block;
      width: 100%;
    }
    
    .player-container {
      width: 100%;
      height: 100%;
      background-color: var(--surface-color);
      display: flex;
      flex-direction: column;
    }

    @media (min-width: 768px) {
      .player-container {
        flex-direction: row;
        align-items: flex-start;
        justify-content: center;
        gap: var(--spacing-xl);
        padding: var(--spacing-xl);
      }
    }

    main {
      width: 100%;
      padding: var(--spacing-lg) var(--spacing-lg) var(--spacing-xl);
      display: flex;
      flex-direction: column;
      flex: 1;
      max-width: 448px;
      margin: 0 auto;
      box-sizing: border-box;
    }

    .header-row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      margin-bottom: var(--spacing-sm);
    }
    
    h2 {
      font-weight: bold;
      line-height: 1.1;
      color: var(--text-dark);
      font-size: 22px;
      margin: 0;
      padding-right: var(--spacing-sm);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .schedule-link {
      display: flex;
      align-items: center;
      gap: var(--spacing-xs);
      font-size: var(--font-size-base);
      font-weight: bold;
      color: var(--text-dark);
      border-bottom: 1px solid var(--border-light);
      padding-bottom: 2px;
      cursor: pointer;
      text-decoration: none;
      transition: color 0.2s;
    }
    .schedule-link:hover {
      color: var(--text-gray);
    }

    .description {
      color: var(--text-gray);
      margin: 0 0 var(--spacing-lg) 0;
      font-size: var(--font-size-base);
      line-height: 1.3;
    }

    .album-container {
      width: 100%;
      max-width: 300px;
      aspect-ratio: 1 / 1;
      margin: 0 auto 20px;
      background-color: var(--background-color);
      border-radius: var(--radius-sm);
      overflow: hidden;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      position: relative;
    }

    .album-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .visualizer-overlay {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 33%;
      z-index: 0;
      opacity: 0.6;
    }

    .live-status {
      margin-bottom: var(--spacing-sm);
    }
    
    .status-badge {
      color: var(--brand-orange);
      font-weight: bold;
      font-size: var(--font-size-sm);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .track-info {
      margin-bottom: 20px;
    }

    .track-title-btn {
      display: flex;
      align-items: center;
      gap: 4px;
      margin-top: 4px;
      cursor: pointer;
      background: transparent;
      border: none;
      padding: 0;
      text-align: left;
    }
    .track-title-btn:hover {
      text-decoration: underline;
    }
    
    h3 {
      font-size: 18px;
      font-weight: bold;
      color: var(--text-dark);
      margin: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    
    .presenters {
      color: #333333;
      font-size: var(--font-size-base);
      margin: 4px 0 0 0;
      line-height: 1.5;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .action-btn {
      width: 100%;
      background-color: var(--brand-orange);
      color: white;
      font-weight: bold;
      height: 50px;
      border-radius: 25px;
      font-size: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      box-shadow: var(--shadow-md);
      transition: background-color 0.2s;
      border: none;
      cursor: pointer;
    }
    .action-btn:active {
      background-color: #CC4400; /* Darker orange */
    }

    .up-next {
      width: 100%;
      max-width: 448px;
      margin: 0 auto;
      padding: var(--spacing-lg) var(--spacing-md);
      border-top: 1px solid var(--border-light);
      background-color: #f9fafb; /* gray-50 */
      box-sizing: border-box;
    }
    
    @media (min-width: 768px) {
      .up-next {
        margin-top: var(--spacing-lg);
        border: none;
        background-color: transparent;
      }
    }

    .up-next h4 {
      font-size: 12px;
      font-weight: bold;
      color: #6b7280; /* gray-500 */
      text-transform: uppercase;
      margin: 0 0 var(--spacing-sm) 0;
    }
    
    .up-next h5 {
      font-weight: bold;
      font-size: 18px;
      color: var(--text-dark);
      margin: 0;
    }

    .up-next p {
      color: var(--text-gray);
      font-size: var(--font-size-base);
      line-height: 1.5;
      margin: 4px 0 0 0;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `;

  private _onSeek(e: Event) {
    const target = e.target as HTMLInputElement;
    const time = Number(target.value);
    this.dispatchEvent(new CustomEvent('seek', {
      detail: { time },
      bubbles: true,
      composed: true
    }));
  }

  private _togglePlay() {
    this.dispatchEvent(new CustomEvent('toggle-play', {
      bubbles: true,
      composed: true
    }));
  }

  private _openSchedule(e: Event) {
    e.preventDefault();
    this.dispatchEvent(new CustomEvent('open-schedule', {
      bubbles: true,
      composed: true
    }));
  }

  private _requestLocalFile(e?: Event) {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    this.dispatchEvent(new CustomEvent('request-local-file', {
      bubbles: true,
      composed: true
    }));
  }

  private _videoElement: HTMLVideoElement | null = null;
  private _player: Player | null = null;

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._player) {
      this._player.dispose();
      this._player = null;
    }
  }

  updated(changedProperties: Map<string, any>) {
    // Initialize Video.js when show updates and media type is video
    if (this.show?.mediaType === 'video') {
      // Check if player already exists
      if (!this._player) {
        setTimeout(() => {
          const videoEl = this.querySelector('video');
          if (videoEl) {
            this._player = videojs(videoEl, {
              controls: false,
              autoplay: false,
              fill: true,
              sources: [{
                src: this.show?.audioUrl || '',
                type: 'video/mp4' // Generic, Video.js usually detects blob/file type
              }]
            }, () => {
              // Player Ready
              // Pass the underlying tech element to AppRoot for event listening
              // video.js tech().el() returns the HTML5 video element
              const techEl = this._player?.tech(true)?.el() as HTMLMediaElement;

              // We also need to ensure click on video toggles play, video.js captures clicks
              // We can add listener to the wrapper or use videojs events
              this._player?.on('click', () => this._togglePlay());

              this.dispatchEvent(new CustomEvent('video-ready', {
                detail: { element: techEl },
                bubbles: true,
                composed: true
              }));
            });
          }
        }, 0);
      } else {
        // Update src if player exists
        // Check if src changed?
        const currentSrc = this._player.src();
        if (currentSrc !== this.show.audioUrl) {
          this._player.src({ src: this.show.audioUrl || '', type: 'video/mp4' });
        }
      }
    } else {
      // Dispose if switching out of video
      if (this._player) {
        this._player.dispose();
        this._player = null;
      }
    }
  }

  render() {
    if (!this.show) return html``;

    if (this.show.mediaType === 'video') {
      return this._renderVideoMode();
    }

    return this._renderAudioMode();
  }

  private _renderVideoMode() {
    return html`
        <div class="relative w-full h-screen bg-black flex items-center justify-center overflow-hidden group">
            <!-- Video Element -->
            <!-- Video Element -->
            <div class="video-js-wrapper w-full h-full">
                <video 
                    id="my-video"
                    class="video-js vjs-default-skin vjs-fill vjs-big-play-centered" 
                    playsinline
                    preload="auto"
                ></video>
            </div>

            <!-- Overlay Controls -->
            <div class="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60 pointer-events-none"></div>

            <!-- Top Header -->
             <div class="absolute top-0 left-0 right-0 p-4 flex justify-between items-start z-10 pointer-events-auto">
                 <div class="text-white">
                     <h2 class="text-lg font-bold shadow-black drop-shadow-md">${this.show?.title}</h2>
                     <p class="text-sm opacity-90 shadow-black drop-shadow-md">${this.show?.description}</p>
                 </div>
                 <button @click=${this._requestLocalFile} class="text-white p-2 hover:bg-white/20 rounded-full backdrop-blur-md">
                     ${renderIcon(FolderOpen, 'w-6 h-6')}
                 </button>
             </div>

            <!-- Center Play/Pause Animation -->
            ${!this.isPlaying ? html`
                <div class="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                    <div class="bg-black/50 rounded-full p-6 backdrop-blur-sm animate-in zoom-in duration-200">
                        ${renderIcon(Play, 'w-12 h-12 text-white fill-white')}
                    </div>
                </div>
            ` : ''}

            <!-- Bottom Info -->
             <div class="absolute bottom-20 left-4 right-4 text-white z-10 pointer-events-none">
                 <div class="flex items-center gap-2 mb-2">
                    <div class="w-8 h-8 rounded-full bg-gray-700 overflow-hidden">
                        <img src="${ifDefined(this.show?.imageUrl)}" class="w-full h-full object-cover">
                    </div>
                    <span class="font-bold drop-shadow-md">Local Video</span>
                 </div>
             </div>

             <!-- Progress Bar -->
             <div class="absolute bottom-0 left-0 right-0 z-20 group-hover:h-2 h-1 transition-all">
                <input 
                    type="range" 
                    min="0" 
                    max="${this.duration || 100}" 
                    .valueAsNumber=${this.currentTime || 0}
                    @input=${this._onSeek}
                    class="w-full h-full appearance-none bg-gray-600/50 accent-[#ff4500] cursor-pointer"
                />
             </div>
        </div>
      `;
  }

  private _renderAudioMode() {
    return html`
      <div class="player-container">
        
        <!-- Main Content Area -->
        <main data-purpose="main-content">
          <!-- Header Section with Schedule Link -->
          <div class="header-row">
            <h2>${this.show?.title}</h2>
            <a class="schedule-link" @click=${this._openSchedule}>
                ${renderIcon(Calendar, 'w-4 h-4')}
                Schedule
            </a>
          </div>
          
          <!-- Subtext Description -->
          <p class="description">
              ${this.show?.description}
          </p>
          
          <!-- Album Art Container -->
          <div class="album-container" data-purpose="album-art-container">
            <img alt="Album Art for ${ifDefined(this.show?.title)}" class="album-img" src="${ifDefined(this.show?.imageUrl)}"/>
              <div class="visualizer-overlay">
                  <sound-visualizer .analyser=${this.analyser} .isPlaying=${this.isPlaying}></sound-visualizer>
              </div>
          </div>
          
          <!-- Live Status Indicator -->
          <div class="live-status">
              <span class="status-badge">
                  • ${this.show?.isLive ? 'LIVE' : 'LOCAL'} · ${this.show?.startTime} - ${this.show?.endTime}
              </span>
          </div>
          
          <!-- Track Information -->
          <div class="track-info">
            <button class="track-title-btn">
              <h3>${this.show?.title}</h3>
              ${renderIcon(ChevronRight, 'w-4 h-4')}
            </button>
            <p class="presenters">
                    ${this.show?.presenters || 'No presenters'}
            </p>
          </div>
          
          <!-- Action Button (Pause) -->
          <button @click=${this._togglePlay} class="action-btn" data-purpose="pause-button">
            ${this.isPlaying ? html`${renderIcon(Pause, 'w-5 h-5 fill-current')} Pause` : html`${renderIcon(Play, 'w-5 h-5 fill-current')} Listen`}
          </button>
        </main>

        <!-- UpNextSection (Desktop side-by-side, mobile stacked) -->
        <section class="up-next" data-purpose="up-next-section">
          <h4>Up Next: 18:00 - 19:00</h4>
          <div>
            <h5>Radio 1 Pop Anthems</h5>
            <p>
                Matt Hallsworth's spinning nothing but feelgood vibes and absolute tunes. Produced by the...
            </p>
          </div>
        </section>

      </div>
    `;
  }
}
