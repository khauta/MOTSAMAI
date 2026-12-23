import type { LText } from './types';

export interface Slot {
  /** Minutes after midnight, Maseru time. */
  start: number;
  end: number;
  title: LText;
}

const L = (en: string, st?: string): LText => ({ en, st });

/** One preview day per channel or station: [start hour, title]. Repeats daily. */
const days: Record<string, Array<[number, LText]>> = {
  'motsamai-one': [[0, L('Night Loop', 'Bosiu')], [6, L('Good Morning, Maseru', 'Lumelang Maseru')], [9, L('River People', 'Batho ba Noka')], [11, L('Khotla: The Discussion', 'Khotla')], [13, L('Lunchtime Litaba', 'Litaba tsa Mots’eare')], [14, L('Above the Clouds', 'Ka Holim’a Maru')], [17, L('The Early Evening', 'Mantsiboea')], [19, L('Litaba at Seven', 'Litaba tsa Bosupa')], [20, L('Kingsway Nights', 'Masiu a Kingsway')], [22, L('Live from the Courtyard', 'E Phelang Lebaleng')]],
  'motsamai-lapa': [[0, L('Quiet Hours', 'Lihora tse Khutsitseng')], [5, L('Songs Before Dawn', 'Lipina Pele ho Mafube')], [8, L('Pot and Fire', 'Pitsa le Mollo')], [12, L('The Long Table', 'Tafole e Telele')], [16, L('After School', 'Ka mor’a Sekolo')], [18, L('Pot and Fire', 'Pitsa le Mollo')], [20, L('Sunday Every Day', 'Sontaha Kamehla')]],
  'motsamai-lebala': [[0, L('Classic Matches', 'Lipapali tsa Khale')], [8, L('Warm Up', 'Boikoetliso')], [12, L('The Touchline', 'Mola oa Lebala')], [15, L('Match of the Afternoon', 'Papali ea Thapama')], [18, L('Highland Racing', 'Mojaho oa Lihlaba')], [21, L('The Touchline', 'Mola oa Lebala')]],
  'motsamai-bana': [[0, L('Sleep Tight', 'Robalang Hantle')], [6, L('Wake Up Song', 'Pina ea ho Tsoha')], [8, L('Thabo and the Lost Lamb', 'Thabo le Konyana e Lahlehileng')], [11, L('Count With Me', 'Bala le ’Na')], [15, L('Litšomo Time', 'Nako ea Litšomo')], [19, L('Bedtime', 'Nako ea ho Robala')]],
  'mohokare-talk': [[0, L('Overnight', 'Bosiu')], [5, L('First Light', 'Mafube')], [9, L('The Open Line', 'Mohala o Bulehileng')], [12, L('Midday Report', 'Tlaleho ea Mots’eare')], [15, L('Drive Home', 'Ho Khutlela Hae')], [19, L('The Late Desk', 'Tafole ea Bosiu')]],
  'sekama-beats': [[0, L('After Hours', 'Ka mor’a Lihora')], [6, L('Breakfast Bounce', 'Hoseng')], [10, L('Work Mix', 'Mosebetsing')], [14, L('The Accordion Hour', 'Hora ea Koriana')], [18, L('New Voices', 'Mantsoe a Macha')], [21, L('Friday Every Day', 'Labohlano Kamehla')]],
  'naleli-gospel': [[0, L('Night Prayer', 'Thapelo ea Bosiu')], [4, L('Songs Before Dawn', 'Lipina Pele ho Mafube')], [9, L('Choirs', 'Likhoaere')], [13, L('Reflection', 'Boinahano')], [18, L('Evening Hymns', 'Lifela tsa Mantsiboea')]],
  'lekhalo-fm': [[0, L('Starlight', 'Linaleli')], [6, L('Mountain Morning', 'Hoseng Thabeng')], [10, L('Farm and Field', 'Temo')], [14, L('Village to Village', 'Motse ho Motse')], [18, L('Litšomo by the Fire', 'Litšomo Pel’a Mollo')], [21, L('Slow Night', 'Bosiu bo Butle')]],
};

export const scheduleFor = (id: string): Slot[] =>
  (days[id] ?? []).map(([h, title], i, all) => ({ start: h * 60, end: (all[i + 1]?.[0] ?? 24) * 60, title }));

const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Maseru', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
export const maseruTime = () => clock.format(new Date());
export const maseruMinutes = () => {
  const [h, m] = maseruTime().split(':').map(Number);
  return h * 60 + m;
};

export const hhmm = (min: number) => `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

export const onNow = (id: string) => {
  const slots = scheduleFor(id);
  const m = maseruMinutes();
  const i = slots.findIndex((s) => m >= s.start && m < s.end);
  return { now: slots[i] as Slot | undefined, next: slots[(i + 1) % (slots.length || 1)] as Slot | undefined };
};
