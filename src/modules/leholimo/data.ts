import type { LText } from '../../platform/types';

/** Sample forecast, stable for a given day and district. Replace `forecast` with a real feed. */
export type Sky = 'sun' | 'cloud' | 'rain' | 'storm' | 'snow' | 'wind';
export interface Day { date: Date; sky: Sky; min: number; max: number; rain: number; wind: number }

export const SKY: Record<Sky, { icon: string; name: LText }> = {
  sun: { icon: 'sun', name: { en: 'Clear', st: 'Ho hlakile' } },
  cloud: { icon: 'cloud', name: { en: 'Cloudy', st: 'Maru' } },
  rain: { icon: 'rain', name: { en: 'Rain', st: 'Pula' } },
  storm: { icon: 'storm', name: { en: 'Thunderstorms', st: 'Lialuma' } },
  snow: { icon: 'snow', name: { en: 'Snow', st: 'Lehloa' } },
  wind: { icon: 'wind', name: { en: 'Windy', st: 'Moea' } },
};

/** Rough cooling for height, so the highlands feel like the highlands. */
const COOLER: Record<string, number> = { 'LS-J': 8, 'LS-K': 7, 'LS-H': 5, 'LS-B': 3, 'LS-G': 2 };

export function forecast(code: string, days = 7): Day[] {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    const dayNo = Math.floor(date.getTime() / 86_400_000);
    const n = Math.abs(Math.sin(dayNo * 12.9898 + code.charCodeAt(3) * 78.233) * 43758.5453) % 1;
    const summer = Math.cos(((date.getMonth() + date.getDate() / 30) / 12) * 2 * Math.PI); // January warm, July cold
    const max = Math.round(21 + summer * 7 - (COOLER[code] ?? 0) + n * 4 - 2);
    const wet = summer > -0.2;
    const sky: Sky = n > 0.82 ? (wet ? 'storm' : max < 9 ? 'snow' : 'wind') : n > 0.62 ? (wet ? 'rain' : 'cloud') : n > 0.4 ? 'cloud' : 'sun';
    return { date, sky, max, min: max - 11 - Math.round(n * 3), rain: sky === 'storm' ? 70 : sky === 'rain' ? 55 : sky === 'cloud' ? 15 : 5, wind: 8 + Math.round(n * 26) };
  });
}
