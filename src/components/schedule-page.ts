import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { X, Play, Pause, SkipBack, SkipForward, RotateCcw, RotateCw, Volume2 } from 'lucide/dist/esm/lucide/src/lucide';
import { renderIcon } from '../utils/lucide-icon';
import { RadioShow } from '../types';
import { ifDefined } from 'lit/directives/if-defined.js';

@customElement('schedule-page')
export class SchedulePage extends LitElement {
    @property({ type: Object }) show?: RadioShow;
    @property({ type: Boolean }) isOpen = false;
    @property({ type: Boolean }) isPlaying = false;
    @property({ type: Number }) currentTime = 0;
    @property({ type: Number }) duration = 0;
    @property({ type: Number }) volume = 1;
    @property({ type: Boolean }) isVideo = false;

    createRenderRoot() {
        return this;
    }

    connectedCallback() {
        super.connectedCallback();
        window.addEventListener('keydown', this._handleKeyDown);
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        window.removeEventListener('keydown', this._handleKeyDown);
    }

    private _handleKeyDown = (e: KeyboardEvent) => {
        if (this.isOpen && e.key === 'Escape') {
            this._close();
        }
    }

    private _close = () => {
        this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
    }

    // Prevent clicks inside the content from closing the modal
    private _handleContentClick = (e: MouseEvent) => {
        e.stopPropagation();
    }

    private _togglePlay = () => {
        this.dispatchEvent(new CustomEvent('toggle-play', { bubbles: true, composed: true }));
    }

    private _seek = (time: number) => {
        this.dispatchEvent(new CustomEvent('seek', {
            detail: { time },
            bubbles: true,
            composed: true
        }));
    }

    private _setVolume = (volume: number) => {
        this.dispatchEvent(new CustomEvent('set-volume', {
            detail: { volume },
            bubbles: true,
            composed: true
        }));
    }

    render() {
        // Styles to ensure it sits on top and transitions smoothly
        // We use a fixed full-screen container that slides up
        const translateClass = this.isOpen ? 'translate-y-0' : 'translate-y-full';

        // Video Mode Styles
        const containerBgClass = this.isVideo ? 'bg-black/40 backdrop-blur-sm' : 'bg-[#F7F7F7]';
        const headerBgClass = this.isVideo ? 'bg-transparent text-white border-white/10' : 'bg-white text-gray-900 border-gray-200';
        const textColorClass = this.isVideo ? 'text-white' : 'text-gray-900';
        const subTextColorClass = this.isVideo ? 'text-white/60' : 'text-gray-500';
        const controlsBgClass = this.isVideo ? 'bg-gradient-to-t from-black/80 to-transparent border-transparent text-white' : 'bg-white shadow-[0_-10px_30px_rgba(0,0,0,0.05)] border-t border-gray-200';

        return html`
    <div 
        class="fixed inset-0 z-50 flex flex-col items-center justify-end pointer-events-none transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${translateClass}"
    >
        
        <!-- Backdrop: Clicking here closes the modal -->
        <!-- We use a massive invisible div that catches clicks outside the main content -->
        <div 
            class="absolute inset-0 pointer-events-auto" 
            @click=${this._close}
        ></div>

        <div 
            class="relative w-full max-w-md h-[95vh] ${containerBgClass} shadow-2xl overflow-hidden flex flex-col rounded-t-[2rem] pointer-events-auto border-t border-gray-200 transition-colors duration-300"
            @click=${this._handleContentClick}
        >
            
            <!-- Handle indicator for mobile feel -->
            <div class="absolute top-0 left-0 right-0 h-6 flex justify-center pt-2 z-30 cursor-pointer" @click=${this._close}>
                <div class="w-12 h-1.5 ${this.isVideo ? 'bg-white/30' : 'bg-gray-300'} rounded-full"></div>
            </div>

            <header class="flex items-center justify-between px-6 py-4 mt-2 border-b ${headerBgClass} sticky top-0 z-20">
                <h1 class="text-xl font-bold ${textColorClass}">Schedule</h1>
                <button @click=${this._close} class="p-2 ${this.isVideo ? 'hover:bg-white/10' : 'hover:bg-gray-100'} rounded-full transition-colors">
                    ${renderIcon(X, `w-6 h-6 ${textColorClass}`)}
                </button>
            </header>

            <main class="flex-1 overflow-y-auto pb-48 ${this.isVideo ? 'opacity-0 pointer-events-none' : 'bg-white'} transition-opacity">
                <!-- Mock Data to match Screenshot -->
                ${this._renderScheduleItem(
            "Pete Tong's Hot Mix",
            "Samer Soltan",
            "03:30 - 04:00",
            "https://lh3.googleusercontent.com/aida-public/AB6AXuDViDPPx_V0kKbAeRZIXI9kNviP9VT14IaKhnIZ0dzlrdbg6ZlzriupXnPPPgfNmA7A08nvzaTsrj4U3zB4ikA1HCWPTWHNIVbLJUahrM8QUTcnPw_11oVbrYfeboRi2OPNVM6juufuR0QUkAkF4zmkzmcSuc9I9DavUH4tZHr92KfYEJbHVc5SOlJGKQVYV4-UDR7V9Td1jNFxx8YfY3n6aVA3nIzjYc-nHVkcdETdq8geQVQl6Z65dyNFe4lCZvJhQSDEIS9F4f4S"
        )}
                ${this._renderScheduleItem(
            "Radio 1 Dance Party Starters",
            "Sonny Fodera, Clemintine Douglas, Alexis Jordan, FISHER, Alice Deejay, Joel Corry",
            "04:00 - 05:00",
            "https://lh3.googleusercontent.com/aida-public/AB6AXuCWHQxIm1LBWsSXxZhasMR_w8299VIiSK5pGbefnR6gnJMm3PEEQ0DFuKPa4_RTbRTA7L0dsDQ6rSH69X6i_iNkSMMLHDxhIQsIKMi17MTIY3HesKUdQkDxu_RdWxLrvMzL7yt8ARgy6Bd_8SHlnUVJsFK3h95OnWYlpR8cWbu-IjWfOfNywddwQyp3qAJVqFHL1U3diBvDLv1hfWD12XxklOnuj5W85tmmCAG9k54VY2vjoQIqtGQxN4l57WOdQ9ujwUCYrsULvHqO"
        )}
                ${this._renderScheduleItem(
            "Radio 1's Dance Anthems",
            "Nonstop classic anthems",
            "05:00 - 06:00",
            "https://lh3.googleusercontent.com/aida-public/AB6AXuAShMirjHF_Wl66Semd79cpF4kleqtgYY_A4zeV92stcarBSBaKn6f5u_dmzXqZ41L100HYXgfEsHLkmtweExfc6x1sra0LcOC_l_EWcCpWotR1hpZVwSCXNCIsbJv691TE8KyQ8HiOwQ59bECw1bBUng2MHkQ-EHj3OXBoA_dZDmvenX_7kBVzy-jY1_wLrm1tHW7q6soSObH86ghlPtfUOKvy87B9ILFK__D9sXpNZ53n_--f4s84UWyjXsgiVSLNbuU5xgUXYRHQ"
        )}
                ${this._renderScheduleItem(
            "Radio 1 Weekend Early Breakfast",
            "with Swarzy",
            "06:00 - 07:00",
            "https://lh3.googleusercontent.com/aida-public/AB6AXuDIc3UBhBe2HB_TFAAq823hFn9B-aPY2IhT-R29daOsX_xuVV9C6cttRMSz3wmIxWO1VZdMu2mzJfDSqX5D40pVCVMei2WJbJOyzreR_ljwUGZZLt8dF2ezls25m1jFnsvbh_vzkL_xBPdXytOU8ulhy8rbYqBnWlM47xALjun0bS2gS3_ZN8OSUN9rlUiKLonzEugo33HuSzP3G2bf6mXsHuY0kSgAr9VfwFRQh10mzxNm696r8eMQT2PTOp-StR__BieTzhwUmgJO"
        )}
                
                <!-- Current Show Highlighted -->
                <div class="flex items-start gap-4 p-4 border-b border-gray-100 bg-gray-50">
                    <img alt="${ifDefined(this.show?.title)}" class="w-16 h-16 object-cover rounded shadow-sm" src="${ifDefined(this.show?.imageUrl)}"/>
                    <div class="flex-1">
                        <h2 class="font-bold text-[15px] text-gray-900 leading-tight">${this.show?.title}</h2>
                        <p class="text-gray-500 text-sm mt-0.5 max-w-[200px] truncate">${this.show?.description}</p>
                        <p class="text-[#E3441D] text-sm mt-1 font-medium">${this.show?.startTime} - ${this.show?.endTime} (On Air)</p>
                    </div>
                </div>
            </main>

            <!-- Bottom Player -->
            <div class="absolute bottom-0 w-full ${controlsBgClass} pt-4 pb-8 px-6">
                <!-- Progress Line -->
                <div class="flex items-center gap-4 mb-8">
                    <div class="flex-1 h-3 group relative cursor-pointer">
                        <!-- Track -->
                        <div class="absolute top-1/2 -translate-y-1/2 left-0 right-0 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                             <!-- Fill -->
                             <div 
                                class="h-full bg-[#E3441D] transition-all duration-100 ease-linear basis-0" 
                                style="width: ${(this.currentTime / (this.duration || 1)) * 100}%"
                             ></div>
                        </div>
                        
                        <!-- Input for interaction -->
                        <input 
                            type="range" 
                            min="0" 
                            max="${this.duration || 100}" 
                            .value=${this.currentTime || 0}
                            @input=${(e: any) => this._seek(Number(e.target.value))}
                            class="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        />
                        
                         <!-- Thumb (Visual Only, positioned by JS/CSS logic or just centered on end of fill) -->
                         <!-- Simplified: Put thumb at correct position -->
                         <div 
                            class="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-[#E3441D] rounded-full border-2 border-white shadow-sm pointer-events-none"
                            style="left: ${(this.currentTime / (this.duration || 1)) * 100}%; transform: translate(-50%, -50%);"
                         ></div>
                    </div>

                    <div class="flex items-center gap-1.5">
                        <div class="w-2.5 h-2.5 bg-[#00CED1] rounded-full animate-pulse"></div>
                        <span class="text-[#00CED1] font-black text-sm tracking-wider">LIVE</span>
                    </div>
                </div>

                <!-- Controls -->
                <div class="flex items-center justify-between px-2 mb-6">
                     <!-- Restart (Start) -->
                     <button @click=${() => this._seek(0)} class="flex flex-col items-center gap-1 group ${textColorClass} active:scale-95 transition-transform">
                        <div class="relative">
                            ${renderIcon(RotateCcw, 'w-7 h-7')}
                            <span class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[40%] text-[8px] font-bold uppercase">Start</span>
                        </div>
                     </button>

                     <!-- Back 20s -->
                     <button @click=${() => this._seek(Math.max(0, this.currentTime - 20))} class="flex flex-col items-center relative group ${textColorClass} active:scale-95 transition-transform">
                        <div class="relative">
                            ${renderIcon(RotateCcw, 'w-8 h-8')}
                             <span class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[40%] text-[8px] font-bold mt-0.5">20</span>
                        </div>
                     </button>

                     <!-- Play/Pause Main -->
                     <button @click=${this._togglePlay} class="w-16 h-16 flex items-center justify-center border-2 ${this.isVideo ? 'border-white' : 'border-900'} rounded-full active:bg-gray-100/10 transition-colors">
                        ${this.isPlaying
                ? renderIcon(Pause, `w-8 h-8 ${textColorClass} fill-current`)
                : renderIcon(Play, `w-8 h-8 ${textColorClass} fill-current translate-x-0.5`)
            }
                     </button>

                     <!-- Fwd 20s -->
                     <button @click=${() => this._seek(Math.min(this.duration, this.currentTime + 20))} class="flex flex-col items-center relative group ${textColorClass} active:scale-95 transition-transform">
                         <div class="relative">
                            ${renderIcon(RotateCw, 'w-8 h-8')}
                            <span class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[40%] text-[8px] font-bold mt-0.5">20</span>
                         </div>
                     </button>

                     <!-- Jump to Live (End) -->
                      <button @click=${() => this._seek(this.duration)} class="flex flex-col items-center group ${textColorClass} active:scale-95 transition-transform">
                        <div class="relative ${textColorClass}">
                             ${renderIcon(SkipForward, 'w-7 h-7')}
                            <span class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[40%] text-[8px] font-bold uppercase">Live</span>
                        </div>
                     </button>
                </div>
                
                 <!-- Volume -->
                <div class="flex items-center justify-between px-2 gap-4">
                    <div class="flex items-center gap-2 flex-1">
                        <button class="${subTextColorClass} active:scale-90 transition-transform flex-shrink-0">
                            ${renderIcon(Volume2, 'w-6 h-6')}
                        </button>
                        <!-- 0-10 Volume Slider -->
                        <div class="relative flex-1 h-8 flex items-center">
                            <input 
                                type="range" 
                                min="0" 
                                max="1" 
                                step="0.1"
                                .value=${this.volume}
                                @input=${(e: any) => this._setVolume(Number(e.target.value))}
                                class="w-full h-1.5 bg-gray-200 rounded-full appearance-none cursor-pointer accent-gray-900"
                            />
                        </div>
                    </div>
    
                    <span class="px-3 py-1 ${this.isVideo ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-900'} rounded-full font-bold text-sm w-12 text-center">
                         ${Math.round(this.volume * 10)}
                    </span>
                </div>
            </div>
        </div>
    </div>
    `;
    }

    private _renderScheduleItem(title: string, subtitle: string, time: string, img: string) {
        return html`
        <div class="flex items-start gap-4 p-4 border-b border-gray-100 hover:bg-white/50 transition-colors">
            <img alt="${title}" class="w-16 h-16 object-cover rounded shadow-sm" src="${img}"/>
            <div class="flex-1">
                <h2 class="font-bold text-[15px] text-gray-900 leading-tight">${title}</h2>
                <p class="text-gray-500 text-sm mt-0.5 line-clamp-2">${subtitle}</p>
                <p class="text-gray-400 text-sm mt-1">${time}</p>
            </div>
        </div>
      `;
    }
}
