import { LitElement, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import {
  House, Newspaper, Trophy, CloudSun, Tv, Headphones, GraduationCap, CookingPot, Palette, Mountain, Leaf, Store, HeartPulse, Lightbulb,
  MapPin, Search, Menu, X, Play, Pause, RotateCcw, RotateCw, Plus, Check, Share2, Download, Lock, ShieldCheck, Settings, User, Library,
  Upload, Radio, Globe, Globe2, Languages, ChevronLeft, ChevronRight, Volume2, VolumeX, Maximize, PictureInPicture2, Clock, Users, HardDrive,
  LayoutDashboard, FileVideo, Trash2, Pencil, Send, Archive, Sun, Cloud, CloudRain, CloudLightning, Snowflake, Wind, FolderOpen, Gauge, BookOpen,
  Star, Mic, Camera, Shapes, Droplet, ListVideo, CircleAlert, Moon, Route, Flame,
} from 'lucide/dist/esm/lucide/src/lucide';
import { renderIcon } from '../utils/lucide-icon';

const icons = {
  home: House, news: Newspaper, sport: Trophy, weather: CloudSun, tv: Tv, listen: Headphones, learn: GraduationCap, food: CookingPot,
  culture: Palette, travel: Mountain, nature: Leaf, business: Store, health: HeartPulse, ideas: Lightbulb, pin: MapPin, search: Search,
  menu: Menu, close: X, play: Play, pause: Pause, back: RotateCcw, forward: RotateCw, plus: Plus, check: Check, share: Share2,
  download: Download, lock: Lock, shield: ShieldCheck, settings: Settings, user: User, library: Library, upload: Upload, radio: Radio,
  globe: Globe, world: Globe2, language: Languages, left: ChevronLeft, right: ChevronRight, volume: Volume2, mute: VolumeX, full: Maximize,
  pip: PictureInPicture2, clock: Clock, people: Users, storage: HardDrive, dashboard: LayoutDashboard, file: FileVideo, trash: Trash2,
  edit: Pencil, send: Send, archive: Archive, sun: Sun, cloud: Cloud, rain: CloudRain, storm: CloudLightning, snow: Snowflake, wind: Wind,
  folder: FolderOpen, data: Gauge, book: BookOpen, star: Star, mic: Mic, camera: Camera, shapes: Shapes, drop: Droplet, list: ListVideo,
  alert: CircleAlert, moon: Moon, route: Route, fire: Flame,
};
export type IconName = keyof typeof icons;

@customElement('ms-icon')
export class MsIcon extends LitElement {
  @property() name: IconName | string = 'home';

  static styles = css`
    :host { display: inline-flex; width: 1.35em; height: 1.35em; flex: none; vertical-align: -.3em; }
    svg { width: 100%; height: 100%; }
    :host([fill]) svg { fill: currentColor; }
  `;

  render() {
    const svg = renderIcon(icons[this.name as IconName] ?? Shapes);
    svg.setAttribute('aria-hidden', 'true');
    return svg;
  }
}
