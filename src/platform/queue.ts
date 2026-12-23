import { Store } from './store';
import { content } from './content/repository';
import { playItem } from './playback';
import { playbackService } from '../services/playback.service';

/** What a chosen mix still has to play. Picking anything else simply leaves the queue behind. */
let line: string[] = [];
let current = '';

const step = () => {
  const item = content.published(line.shift() ?? '');
  current = item?.id ?? '';
  if (item && playbackService.getState().show?.id !== item.id) void playItem(item);
};

export const playMix = (ids: string[]) => {
  line = [...ids];
  step();
};

/** Sleep timer. `until` is a time, or 'end' to stop after the current programme. */
export const rest = new Store<{ until: number | 'end' | null }>({ until: null });
let timer = 0;

export const restIn = (minutes: number | 'end' | null) => {
  clearTimeout(timer);
  rest.set({ until: typeof minutes === 'number' ? Date.now() + minutes * 60_000 : minutes });
  if (typeof minutes === 'number') timer = window.setTimeout(fade, minutes * 60_000);
};

/** Lower the sound over a few seconds, stop, then put the volume back for next time. */
function fade() {
  const volume = playbackService.getState().volume;
  let n = 10;
  const id = setInterval(() => {
    n -= 1;
    playbackService.setVolume((volume * n) / 10);
    if (n > 0) return;
    clearInterval(id);
    playbackService.pause();
    playbackService.setVolume(volume);
    rest.set({ until: null });
  }, 400);
}

playbackService.addEventListener('ended', (e) => {
  if (rest.value.until === 'end') {
    line = [];
    // Later listeners, such as "play the next one", still need to see the choice.
    setTimeout(() => rest.set({ until: null }));
    return;
  }
  if ((e as CustomEvent).detail.id === current) step();
});
