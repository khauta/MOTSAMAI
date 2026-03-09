import { LitElement, html, css } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';

@customElement('sound-visualizer')
export class SoundVisualizer extends LitElement {
    @property({ type: Object }) analyser: AnalyserNode | null = null;
    @property({ type: Boolean }) isPlaying = false;

    @query('canvas') private canvas!: HTMLCanvasElement;

    private _animationId: number | null = null;
    private _dataArray: Uint8Array | null = null;

    static styles = css`
    :host {
      display: block;
      width: 100%;
      height: 100%;
      pointer-events: none; /* Let clicks pass through */
    }
    
    canvas {
      width: 100%;
      height: 100%;
      display: block;
    }
  `;

    updated(changedProperties: Map<string, any>) {
        if (changedProperties.has('isPlaying') || changedProperties.has('analyser')) {
            this._handleStateChange();
        }
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        this._stopAnimation();
    }

    private _handleStateChange() {
        if (this.isPlaying && this.analyser) {
            this._startAnimation();
        } else {
            this._stopAnimation();
            // Clear canvas if paused? Or leave last frame? 
            // Let's clear for a cleaner look or fade out.
            // For now, simple stop.
        }
    }

    private _startAnimation() {
        if (this._animationId) return; // Already running

        const canvas = this.canvas;
        const ctx = canvas.getContext('2d');
        if (!ctx || !this.analyser) return;

        // Set buffer size based on analyser fftSize
        const bufferLength = this.analyser.frequencyBinCount;
        this._dataArray = new Uint8Array(bufferLength);

        const renderFrame = () => {
            this._animationId = requestAnimationFrame(renderFrame);

            if (!this.analyser || !this._dataArray) return;

            this.analyser.getByteFrequencyData(this._dataArray as any);

            // Canvas dimensions
            // Need to handle DPI
            const dpr = window.devicePixelRatio || 1;
            const rect = canvas.getBoundingClientRect();

            // Update canvas size if needed (resize observer would be better but this is simple)
            if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
                canvas.width = rect.width * dpr;
                canvas.height = rect.height * dpr;
            }

            // Clear
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Draw
            const width = canvas.width;
            const height = canvas.height;
            const barWidth = (width / bufferLength) * 2.5;
            let barHeight;
            let x = 0;

            for (let i = 0; i < bufferLength; i++) {
                barHeight = this._dataArray[i] / 255 * height;

                // Gradient or styling
                // Let's make it look cool - orange to transparent
                // const gradient = ctx.createLinearGradient(0, height - barHeight, 0, height);
                // gradient.addColorStop(0, '#ff4500');
                // gradient.addColorStop(1, 'rgba(255, 69, 0, 0.2)');

                ctx.fillStyle = `rgba(255, 69, 0, ${this._dataArray[i] / 255})`; // Dynamic opacity

                // Classic bar visualizer
                // ctx.fillRect(x, height - barHeight, barWidth, barHeight);

                // Or maybe a centered wave?
                // Let's do a bottom-aligned bar graph for now, familiar and clean.

                // Premium look: Rounded caps?
                // ctx.beginPath();
                // ctx.roundRect(x, height - barHeight, barWidth, barHeight, [4, 4, 0, 0]);
                // ctx.fill();

                // Let's try a mirrored wave from center
                // const y = height / 2;
                // ctx.fillStyle = 'rgba(255, 69, 0, 0.8)';
                // ctx.fillRect(x, y - barHeight / 2, barWidth, barHeight);

                // Let's stick to the prompt: "flows in sync... visual should show up right on the window ui"
                // A subtle background visualization across the bottom or behind album art?
                // Let's go for bottom aligned bars, but smoothed.

                ctx.fillRect(x, height - barHeight, barWidth, barHeight);

                x += barWidth + 1;
            }
        };

        renderFrame();
    }

    private _stopAnimation() {
        if (this._animationId) {
            cancelAnimationFrame(this._animationId);
            this._animationId = null;
        }
    }

    render() {
        return html`<canvas></canvas>`;
    }
}
