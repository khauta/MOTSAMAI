import type { ContentItem, LText } from '../platform/types';

export const clock = (s: number) => {
  if (!isFinite(s) || s < 0) return '0:00';
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = String(Math.floor(s % 60)).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
};

export const minutes = (s: number | undefined) => (s ? `${Math.max(1, Math.round(s / 60))} min` : '');

export const ago = (at: number, lang: 'en' | 'st') => {
  const m = Math.max(0, Math.round((Date.now() - at) / 60_000));
  const st = lang === 'st';
  if (m < 1) return st ? 'hona joale' : 'just now';
  if (m < 60) return st ? `metsotso e ${m} e fetileng` : `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return st ? `lihora tse ${h} tse fetileng` : `${h} hr ago`;
  const d = Math.round(h / 24);
  if (d < 7) return st ? `matsatsi a ${d} a fetileng` : `${d} day${d > 1 ? 's' : ''} ago`;
  if (st) { const x = new Date(at); return `${x.getDate()} ${MONTHS[x.getMonth()]} ${x.getFullYear()}`; }
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(at);
};

const DAYS = ['Sontaha', 'Mantaha', 'Labobeli', 'Laboraro', 'Labone', 'Labohlano', 'Moqebelo'];
const MONTHS = ['Pherekhong', 'Hlakola', 'Hlakubele', '’Mesa', 'Motšeanong', 'Phupjane', 'Phupu', 'Phato', 'Loetse', 'Mphalane', 'Pulungoana', 'Tšitoe'];

/** Browsers carry no Sesotho calendar names, so they live here. */
export const weekday = (d: Date, lang: 'en' | 'st') => (lang === 'st' ? DAYS[d.getDay()] : d.toLocaleDateString('en-GB', { weekday: 'long' }));
export const longDate = (d: Date, lang: 'en' | 'st') =>
  lang === 'st' ? `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}` : d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

export const bytes = (n: number) => (n < 1e6 ? `${Math.max(1, Math.round(n / 1e3))} KB` : n < 1e9 ? `${(n / 1e6).toFixed(1)} MB` : `${(n / 1e9).toFixed(2)} GB`);

const CATEGORIES: Record<string, LText> = {
  maseru: { en: 'Maseru' }, lesotho: { en: 'Lesotho' }, africa: { en: 'Africa', st: 'Afrika' }, world: { en: 'World', st: 'Lefats’e' },
  business: { en: 'Business', st: 'Khoebo' }, technology: { en: 'Technology', st: 'Theknoloji' }, health: { en: 'Health', st: 'Bophelo' },
  football: { en: 'Football', st: 'Bolo ea maoto' }, athletics: { en: 'Athletics', st: 'Lebelo' }, 'horse-racing': { en: 'Horse racing', st: 'Mojaho oa lipere' }, netball: { en: 'Netball', st: 'Netbolo' },
  art: { en: 'Art', st: 'Bonono' }, heritage: { en: 'Heritage', st: 'Lefa' }, music: { en: 'Music', st: 'Mino' }, words: { en: 'Words', st: 'Mantsoe' },
  roads: { en: 'Roads', st: 'Litsela' }, places: { en: 'Places', st: 'Libaka' }, outdoors: { en: 'Outdoors', st: 'Ka ntle' },
  plants: { en: 'Plants', st: 'Limela' }, animals: { en: 'Animals', st: 'Liphoofolo' }, climate: { en: 'Climate', st: 'Tlelaemete' },
  'small-business': { en: 'Small business', st: 'Likhoebo tse nyane' }, money: { en: 'Money', st: 'Chelete' }, farming: { en: 'Farming', st: 'Temo' },
  body: { en: 'Body', st: '’Mele' }, mind: { en: 'Mind', st: 'Kelello' }, movement: { en: 'Movement', st: 'Motsamao' },
  energy: { en: 'Energy', st: 'Matla' }, language: { en: 'Language', st: 'Puo' }, creators: { en: 'Creators', st: 'Baqapi' },
  documentary: { en: 'Documentary', st: 'Tokomane' }, drama: { en: 'Drama', st: 'Tšoantšiso' }, comedy: { en: 'Comedy', st: 'Metlae' }, food: { en: 'Food', st: 'Lijo' },
  sport: { en: 'Sport', st: 'Lipapali' }, children: { en: 'Children', st: 'Bana' }, factual: { en: 'Factual', st: 'Linnete' }, shorts: { en: 'Shorts', st: 'Tse khuts’oane' }, live: { en: 'Live', st: 'E phelang' },
  faith: { en: 'Faith', st: 'Tumelo' }, learning: { en: 'Learning', st: 'Thuto' }, talk: { en: 'Talk', st: 'Meqoqo' }, stories: { en: 'Stories', st: 'Lipale' },
  everyday: { en: 'Everyday', st: 'Kamehla' }, baking: { en: 'Baking', st: 'Ho baka' }, drinks: { en: 'Drinks', st: 'Lino' },
  maths: { en: 'Maths', st: 'Lipalo' }, science: { en: 'Science', st: 'Saense' }, sesotho: { en: 'Sesotho' }, english: { en: 'English', st: 'Senyesemane' }, social: { en: 'Social studies', st: 'Thuto ea sechaba' },
};
export const categoryName = (c: string): LText => CATEGORIES[c] ?? { en: c.charAt(0).toUpperCase() + c.slice(1) };

export const playable = (i: ContentItem) => i.kind !== 'article' && i.kind !== 'lesson' && i.kind !== 'recipe';
