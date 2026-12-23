import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { renderIcon } from '../utils/lucide-icon';
import { playbackService, PlaybackState } from '../services/playback.service';
import { localizationService, TranslationDictionary } from '../services/localization.service';
import { RadioShow } from '../types';

import './motsamai-bottom-sheet';
import './motsamai-media-card';
import './motsamai-audio-controller';

@customElement('schedule-overlay')
export class ScheduleOverlay extends LitElement {
  @property({ type: Boolean }) isOpen = false;

  @state() private playback: PlaybackState = playbackService.getState();
  @state() private dict: TranslationDictionary = localizationService.getDictionary();

  private _unsubs: Array<() => void> = [];

  // Static mock schedule items conforming to the original BBC Sounds list
  private readonly scheduleItems = [
    {
      id: 'sch1',
      title: "Pete Tong's Hot Mix",
      description: "Samer Soltan",
      startTime: "03:30",
      endTime: "04:00",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDViDPPx_V0kKbAeRZIXI9kNviP9VT14IaKhnIZ0dzlrdbg6ZlzriupXnPPPgfNmA7A08nvzaTsrj4U3zB4ikA1HCWPTWHNIVbLJUahrM8QUTcnPw_11oVbrYfeboRi2OPNVM6juufuR0QUkAkF4zmkzmcSuc9I9DavUH4tZHr92KfYEJbHVc5SOlJGKQVYV4-UDR7V9Td1jNFxx8YfY3n6aVA3nIzjYc-nHVkcdETdq8geQVQl6Z65dyNFe4lCZvJhQSDEIS9F4f4S",
      audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
      isLive: false
    },
    {
      id: 'sch2',
      title: "Radio 1 Dance Party Starters",
      description: "Sonny Fodera, Clemintine Douglas, Alexis Jordan, FISHER, Alice Deejay, Joel Corry",
      startTime: "04:00",
      endTime: "05:00",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCWHQxIm1LBWsSXxZhasMR_w8299VIiSK5pGbefnR6gnJMm3PEEQ0DFuKPa4_RTbRTA7L0dsDQ6rSH69X6i_iNkSMMLHDxhIQsIKMi17MTIY3HesKUdQkDxu_RdWxLrvMzL7yt8ARgy6Bd_8SHlnUVJsFK3h95OnWYlpR8cWbu-IjWfOfNywddwQyp3qAJVqFHL1U3diBvDLv1hfWD12XxklOnuj5W85tmmCAG9k54VY2vjoQIqtGQxN4l57WOdQ9ujwUCYrsULvHqO",
      audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
      isLive: false
    },
    {
      id: 'sch3',
      title: "Radio 1's Dance Anthems",
      description: "Nonstop classic anthems",
      startTime: "05:00",
      endTime: "06:00",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAShMirjHF_Wl66Semd79cpF4kleqtgYY_A4zeV92stcarBSBaKn6f5u_dmzXqZ41L100HYXgfEsHLkmtweExfc6x1sra0LcOC_l_EWcCpWotR1hpZVwSCXNCIsbJv691TE8KyQ8HiOwQ59bECw1bBUng2MHkQ-EHj3OXBoA_dZDmvenX_7kBVzy-jY1_wLrm1tHW7q6soSObH86ghlPtfUOKvy87B9ILFK__D9sXpNZ53n_--f4s84UWyjXsgiVSLNbuU5xgUXYRHQ",
      audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
      isLive: false
    },
    {
      id: 'sch4',
      title: "Radio 1 Weekend Early Breakfast",
      description: "with Swarzy",
      startTime: "06:00",
      endTime: "07:00",
      imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDIc3UBhBe2HB_TFAAq823hFn9B-aPY2IhT-R29daOsX_xuVV9C6cttRMSz3wmIxWO1VZdMu2mzJfDSqX5D40pVCVMei2WJbJOyzreR_ljwUGZZLt8dF2ezls25m1jFnsvbh_vzkL_xBPdXytOU8ulhy8rbYqBnWlM47xALjun0bS2gS3_ZN8OSUN9rlUiKLonzEugo33HuSzP3G2bf6mXsHuY0kSgAr9VfwFRQh10mzxNm696r8eMQT2PTOp-StR__BieTzhwUmgJO",
      audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
      isLive: false
    }
  ];

  connectedCallback() {
    super.connectedCallback();
    this._unsubs.push(
      playbackService.subscribe((state) => {
        this.playback = state;
        this.requestUpdate();
      })
    );
    this._unsubs.push(
      localizationService.subscribe((_, dict) => {
        this.dict = dict;
        this.requestUpdate();
      })
    );
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._unsubs.forEach(unsub => unsub());
  }

  static styles = css`
    .schedule-container {
      display: flex;
      flex-direction: column;
      height: 100%;
      box-sizing: border-box;
    }

    .scroll-area {
      flex: 1;
      overflow-y: auto;
      padding-bottom: 220px;
    }

    .bottom-player-section {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      background-color: var(--surface-color);
      border-top: 1px solid var(--border-light);
      padding: var(--spacing-md) var(--spacing-lg) calc(var(--spacing-md) + env(safe-area-inset-bottom)) var(--spacing-lg);
      box-shadow: 0 -10px 30px rgba(0,0,0,0.05);
      z-index: 100;
    }

    .slider-timeline {
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
      margin-bottom: var(--spacing-sm);
    }

    .progress-bar-container {
      flex: 1;
      position: relative;
      height: 24px;
      display: flex;
      align-items: center;
      cursor: pointer;
    }

    .progress-bar-input {
      width: 100%;
      height: 6px;
      border-radius: var(--radius-full);
      background-color: var(--border-light);
      appearance: none;
      outline: none;
      cursor: pointer;
    }

    .progress-bar-input::-webkit-slider-thumb {
      appearance: none;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background-color: var(--brand-orange, #FF5500);
      border: 2px solid #ffffff;
      box-shadow: var(--shadow-sm);
    }

    .progress-bar-input::-moz-range-thumb {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background-color: var(--brand-orange, #FF5500);
      border: 2px solid #ffffff;
      box-shadow: var(--shadow-sm);
    }

    .live-badge {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }

    .pulse-dot {
      width: 10px;
      height: 10px;
      background-color: var(--brand-turquoise, #00CED1);
      border-radius: 50%;
      animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
    }

    .live-text {
      color: var(--brand-turquoise, #00CED1);
      font-weight: 900;
      font-size: 13px;
      letter-spacing: 0.05em;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: .5; }
    }
  `;

  private _close() {
    this.dispatchEvent(new CustomEvent('close-schedule', { bubbles: true, composed: true }));
  }

  private _handlePlayShow(show: any) {
    const showPayload: RadioShow = {
      id: show.id,
      title: show.title,
      description: show.description,
      startTime: show.startTime,
      endTime: show.endTime,
      imageUrl: show.imageUrl,
      audioUrl: show.audioUrl,
      isLive: show.isLive
    };
    playbackService.play(showPayload);
  }

  private _handleSeek(e: any) {
    playbackService.seek(Number(e.target.value));
  }

  private _handleControllerSeek(e: CustomEvent) {
    playbackService.seek(e.detail.time);
  }

  private _handleControllerVolume(e: CustomEvent) {
    playbackService.setVolume(e.detail.volume);
  }

  private _handleControllerSpeed(e: CustomEvent) {
    playbackService.setSpeed(e.detail.speed);
  }

  render() {
    return html`
      <motsamai-bottom-sheet 
        .isOpen=${this.isOpen} 
        .sheetTitle=${this.dict.schedule}
        @close=${this._close}
      >
        <div class="schedule-container">
          <div class="scroll-area">
            
            <!-- List out all schedule items dynamically using motsamai-media-card -->
            ${this.scheduleItems.map(item => {
              const isActive = this.playback.show?.id === item.id;
              return html`
                <motsamai-media-card
                  .mediaId=${item.id}
                  .title=${item.title}
                  .subtitle=${item.description}
                  .timeLabel="${item.startTime} - ${item.endTime} ${item.isLive ? `(${this.dict.live})` : ''}"
                  .imageUrl=${item.imageUrl}
                  .isPlaying=${isActive && this.playback.isPlaying}
                  .isLive=${item.isLive}
                  @play-media=${() => this._handlePlayShow(item)}
                  @share-media=${() => {
                    const text = `Listen to "${item.title}" on Motsamai! 🇱🇸\n\n${window.location.href}?schedule=${item.id}`;
                    window.location.href = `whatsapp://send?text=${encodeURIComponent(text)}`;
                  }}
                ></motsamai-media-card>
              `;
            })}

            <!-- Current Active Playing Item Highlighted in list if not in main items -->
            ${this.playback.show && !this.scheduleItems.some(i => i.id === this.playback.show?.id) ? html`
              <motsamai-media-card
                .mediaId=${this.playback.show.id}
                .title=${this.playback.show.title}
                .subtitle=${this.playback.show.description}
                .timeLabel="${this.playback.show.startTime} - ${this.playback.show.endTime} (On Air)"
                .imageUrl=${this.playback.show.imageUrl}
                .isPlaying=${this.playback.isPlaying}
                .isLive=${this.playback.show.isLive || false}
                @play-media=${() => playbackService.togglePlay()}
              ></motsamai-media-card>
            ` : null}

          </div>

          <!-- Decoupled Controller in Bottom Section -->
          <div class="bottom-player-section">
            <div class="slider-timeline">
              <div class="progress-bar-container">
                <input 
                  class="progress-bar-input"
                  type="range" 
                  min="0" 
                  max="${this.playback.duration || 100}" 
                  .value=${String(this.playback.currentTime || 0)}
                  @input=${this._handleSeek}
                  aria-label="Seek progress"
                />
              </div>

              <!-- Pulser dot badge -->
              <div class="live-badge">
                <div class="pulse-dot"></div>
                <span class="live-text">${this.dict.live}</span>
              </div>
            </div>

            <!-- Controller icons deck -->
            <motsamai-audio-controller
              .isPlaying=${this.playback.isPlaying}
              .currentTime=${this.playback.currentTime}
              .duration=${this.playback.duration}
              .volume=${this.playback.volume}
              .speed=${this.playback.speed}
              .isLive=${this.playback.show?.isLive || false}
              @toggle-play=${() => playbackService.togglePlay()}
              @seek=${this._handleControllerSeek}
              @set-volume=${this._handleControllerVolume}
              @set-speed=${this._handleControllerSpeed}
            ></motsamai-audio-controller>
          </div>
        </div>
      </motsamai-bottom-sheet>
    `;
  }
}
