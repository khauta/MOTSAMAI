import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { Play, ChevronRight } from 'lucide/dist/esm/lucide/src/lucide';
import { renderIcon } from '../utils/lucide-icon';

@customElement('motsamai-featured-slider')
export class MotsamaiFeaturedSlider extends LitElement {
  @state() private activeIndex = 0;
  private autoPlayInterval: any = null;

  private readonly slides = [
    {
      id: 'feat1',
      title: 'Motsamai Originals: The Future of Sound',
      description: 'Dive into the minds of visionaries. Our flagship series explores the intersection of design, technology, and human experience.',
      bannerUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1600&q=80',
      badge: 'EXCLUSIVES',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
      mediaType: 'audio' as const,
      startTime: '00:00',
      endTime: '58:00'
    },
    {
      id: 'feat2',
      title: 'Lesotho Urban Beats FM',
      description: 'The hottest techno, deep house, and electronic releases live from the heart of Maseru.',
      bannerUrl: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=1600&q=80',
      badge: 'LIVE BROADCAST',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
      mediaType: 'audio' as const,
      startTime: '00:00',
      endTime: 'Live'
    },
    {
      id: 'feat3',
      title: 'Design Matters with Debbie Millman',
      description: 'Exploring the creative journeys of the world\'s most famous artists, designers, and cultural icons.',
      bannerUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1600&q=80',
      badge: 'PODCAST',
      audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
      mediaType: 'audio' as const,
      startTime: '00:00',
      endTime: '42:15'
    }
  ];

  static styles = css`
    :host {
      display: block;
      width: 100%;
      box-sizing: border-box;
    }

    .slider-banner {
      width: 100%;
      height: 320px;
      border-radius: var(--radius-xl);
      border: 1px solid rgba(255, 255, 255, 0.1);
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      padding: var(--spacing-xl);
      box-sizing: border-box;
      background-size: cover;
      background-position: center;
      box-shadow: var(--shadow-lg);
      transition: background-image 0.5s ease-in-out;
    }

    @media (min-width: 768px) {
      .slider-banner {
        height: 400px;
        padding: 48px;
      }
    }

    .banner-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(to top, rgba(22, 12, 6, 0.95) 0%, rgba(22, 12, 6, 0.4) 60%, rgba(22, 12, 6, 0.1) 100%);
      z-index: 1;
    }

    .banner-content {
      position: relative;
      z-index: 5;
      max-width: 600px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      animation: fadeIn 0.4s ease-out;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .banner-badge {
      font-family: var(--font-technical);
      font-size: 10px;
      font-weight: 700;
      color: #ffffff;
      background-color: var(--primary-container);
      padding: 4px 10px;
      border-radius: var(--radius-sm);
      width: fit-content;
      text-transform: uppercase;
      letter-spacing: 0.15em;
    }

    h1 {
      font-family: var(--font-display);
      font-size: clamp(24px, 4vw, 36px);
      font-weight: 800;
      color: var(--on-surface);
      line-height: 1.15;
      margin: 0;
    }

    p {
      font-family: var(--font-body);
      font-size: clamp(14px, 2vw, 15px);
      color: var(--on-surface-variant);
      line-height: 1.5;
      margin: 0;
    }

    .banner-actions {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-top: 8px;
    }

    .btn-primary {
      background-color: var(--primary-container);
      color: #ffffff;
      font-family: var(--font-display);
      font-size: 13px;
      font-weight: 700;
      padding: 10px 24px;
      border-radius: var(--radius-full);
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      box-shadow: 0 4px 12px rgba(255, 122, 0, 0.3);
      transition: var(--transition-fast);
    }

    .btn-primary:hover {
      background-color: #ff9100;
      transform: translateY(-1px);
    }

    .btn-primary:active {
      transform: translateY(0);
    }

    .btn-secondary {
      background-color: rgba(255, 255, 255, 0.08);
      color: #ffffff;
      font-family: var(--font-display);
      font-size: 13px;
      font-weight: 700;
      padding: 10px 24px;
      border-radius: var(--radius-full);
      border: 1px solid rgba(255, 255, 255, 0.15);
      cursor: pointer;
      transition: var(--transition-fast);
    }

    .btn-secondary:hover {
      background-color: rgba(255, 255, 255, 0.18);
    }

    .dots-indicator {
      position: absolute;
      bottom: 24px;
      right: 24px;
      display: flex;
      gap: 8px;
      z-index: 5;
    }

    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background-color: rgba(255, 255, 255, 0.3);
      cursor: pointer;
      transition: var(--transition-smooth);
    }

    .dot.active {
      background-color: var(--primary-container);
      width: 20px;
      border-radius: var(--radius-full);
    }
  `;

  connectedCallback() {
    super.connectedCallback();
    this._startAutoPlay();
  }

  disconnectedCallback() {
    this._stopAutoPlay();
    super.disconnectedCallback();
  }

  private _startAutoPlay() {
    this._stopAutoPlay();
    this.autoPlayInterval = setInterval(() => {
      this.activeIndex = (this.activeIndex + 1) % this.slides.length;
    }, 8000);
  }

  private _stopAutoPlay() {
    if (this.autoPlayInterval) {
      clearInterval(this.autoPlayInterval);
      this.autoPlayInterval = null;
    }
  }

  private _setSlide(index: number) {
    this.activeIndex = index;
    this._startAutoPlay();
  }

  private _onPlay() {
    const slide = this.slides[this.activeIndex];
    const showPayload = {
      id: slide.id,
      title: slide.title,
      description: slide.description,
      startTime: slide.startTime,
      endTime: slide.endTime,
      imageUrl: slide.bannerUrl,
      audioUrl: slide.audioUrl,
      mediaType: slide.mediaType,
      isLive: slide.badge === 'LIVE BROADCAST'
    };
    this.dispatchEvent(new CustomEvent('featured-play', {
      detail: { show: showPayload },
      bubbles: true,
      composed: true
    }));
  }

  private _onViewShow() {
    const slide = this.slides[this.activeIndex];
    this.dispatchEvent(new CustomEvent('show-toast', {
      detail: { message: `Selected: "${slide.title}". Loading in Play Module.`, type: 'info' },
      bubbles: true,
      composed: true
    }));
    this._onPlay();
  }

  render() {
    const slide = this.slides[this.activeIndex];

    return html`
      <div class="slider-banner" style="background-image: url('${slide.bannerUrl}');">
        <div class="banner-overlay"></div>
        
        <div class="banner-content" .key=${this.activeIndex}>
          <span class="banner-badge">${slide.badge}</span>
          <h1>${slide.title}</h1>
          <p>${slide.description}</p>
          
          <div class="banner-actions">
            <button class="btn-primary" @click=${this._onPlay}>
              ${renderIcon(Play, 'w-4 h-4 fill-current')}
              Listen Now
            </button>
            <button class="btn-secondary" @click=${this._onViewShow}>View Show</button>
          </div>
        </div>

        <div class="dots-indicator" aria-label="Slider indicators">
          ${this.slides.map((_, index) => html`
            <div 
              class="dot ${this.activeIndex === index ? 'active' : ''}"
              @click=${() => this._setSlide(index)}
            ></div>
          `)}
        </div>
      </div>
    `;
  }
}
