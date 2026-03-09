import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { AlignJustify, Pause, Play, ChevronRight, FolderOpen, Menu } from 'lucide/dist/esm/lucide/src/lucide';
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

  createRenderRoot() {
    return this;
  }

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
      <div class="w-full h-full bg-white flex flex-col md:flex-row md:items-center md:justify-center md:gap-12 md:p-8 md:pb-32">
        
        <!-- Mobile Header (Visible only on mobile) -->
        <div class="px-5 py-5 md:hidden w-full">
          <div class="flex items-start justify-between">
            <div class="flex-1 pr-4">
              <h2 class="text-[20px] font-extrabold text-black leading-tight tracking-tight truncate">${this.show?.title}</h2>
              <p class="text-gray-600 text-sm mt-1 tracking-wide truncate">${this.show?.description}</p>
            </div>
            <button class="text-gray-600 text-[15px] flex items-center gap-1 hover:text-black pt-0.5">
              Schedule ${renderIcon(Menu, 'w-[18px] h-[18px]')}
            </button>
          </div>
        </div>

        <!-- Album Art Container (Full width on mobile, rounded box on desktop) -->
        <div class="relative w-full aspect-square md:w-[450px] md:h-[450px] md:rounded-2xl overflow-hidden shadow-sm md:shadow-2xl flex-shrink-0 bg-gray-900 mx-auto">
          <img
            src="${ifDefined(this.show?.imageUrl)}"
            alt="${ifDefined(this.show?.title)}"
            class="w-full h-full object-cover opacity-90"
          />
          <!-- Overlay Graphic Element mimicking screenshot -->
          <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div class="w-48 h-48 bg-black/95 rounded-full flex flex-col items-center justify-center z-10 relative">
               <span class="text-white font-[900] text-5xl tracking-[-.05em] mt-2">1A</span>
               <div class="absolute -bottom-2 text-black font-[900] uppercase text-2xl tracking-widest drop-shadow-sm mix-blend-color-burn">
                 ANTHEMS
               </div>
               <div class="absolute -bottom-2 text-black font-[900] uppercase text-2xl tracking-widest drop-shadow-md opacity-80">
                 ANTHEMS
               </div>
            </div>
            
            <!-- Visualizer Overlay inside Art -->
             <div class="absolute bottom-0 left-0 right-0 h-1/3 z-0 opacity-60">
                <sound-visualizer .analyser=${this.analyser} .isPlaying=${this.isPlaying}></sound-visualizer>
             </div>
          </div>
        </div>

        <!-- Desktop Details (Visible only on md+) -->
        <div class="hidden md:flex flex-col flex-1 max-w-md">
            <div class="mb-8">
                <h2 class="text-4xl font-extrabold text-black leading-tight mb-3 tracking-tight">${this.show?.title}</h2>
                <p class="text-gray-500 text-xl font-medium">${this.show?.description}</p>
            </div>
            
            <div class="flex flex-col gap-4 mt-4">
                <button class="w-fit text-black hover:bg-gray-100 flex items-center gap-2 font-bold px-6 py-3 rounded-full border-2 border-gray-200 transition-colors">
                    View Schedule ${renderIcon(Menu, 'w-5 h-5')}
                </button>
            </div>
        </div>

      </div>
    `;
  }
}
