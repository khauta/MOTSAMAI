import { Store } from './store';
import type { ContentItem, GeoPolicy, LText } from './types';

export interface Place {
  code: string;
  name: LText;
  /** Main town, for districts. */
  town?: string;
}

/** ISO 3166-2:LS. */
export const DISTRICTS: Place[] = [
  { code: 'LS-A', name: { en: 'Maseru' }, town: 'Maseru' },
  { code: 'LS-B', name: { en: 'Butha-Buthe' }, town: 'Butha-Buthe' },
  { code: 'LS-C', name: { en: 'Leribe' }, town: 'Hlotse' },
  { code: 'LS-D', name: { en: 'Berea' }, town: 'Teyateyaneng' },
  { code: 'LS-E', name: { en: 'Mafeteng' }, town: 'Mafeteng' },
  { code: 'LS-F', name: { en: "Mohale's Hoek" }, town: "Mohale's Hoek" },
  { code: 'LS-G', name: { en: 'Quthing' }, town: 'Moyeni' },
  { code: 'LS-H', name: { en: "Qacha's Nek" }, town: "Qacha's Nek" },
  { code: 'LS-J', name: { en: 'Mokhotlong' }, town: 'Mokhotlong' },
  { code: 'LS-K', name: { en: 'Thaba-Tseka' }, town: 'Thaba-Tseka' },
];

export const COUNTRIES: Place[] = [
  { code: 'ZA', name: { en: 'South Africa', st: 'Afrika Boroa' } },
  { code: 'GB', name: { en: 'United Kingdom' } },
  { code: 'XX', name: { en: 'Rest of the world', st: 'Lefats’e lohle' } },
];

export const PLACES = [...DISTRICTS, { code: 'LS', name: { en: 'All of Lesotho', st: 'Lesotho kaofela' } }, ...COUNTRIES];

export const placeName = (code: string) => PLACES.find((p) => p.code === code)?.name ?? { en: code };

/**
 * Where the visitor is. In this preview the visitor chooses. In production the edge
 * sets it from the connection, and the same policy is enforced again when the stream
 * gateway issues a playback ticket. This client check only explains the decision.
 */
export const region = new Store<string>('LS-A', 'motsamai-region');

const covers = (codes: string[] | undefined, place: string) =>
  !!codes?.some((c) => c === place || place.startsWith(c + '-'));

export const geoAllows = (policy: GeoPolicy | undefined, place: string): boolean => {
  if (!policy) return true;
  if (covers(policy.block, place)) return false;
  return !policy.allow?.length || covers(policy.allow, place);
};

export type Verdict = { ok: true } | { ok: false; reason: 'region' | 'not-yet' | 'expired' };

export const availability = (item: ContentItem, place = region.value, now = Date.now()): Verdict => {
  if (item.rights.opensAt && now < item.rights.opensAt) return { ok: false, reason: 'not-yet' };
  if (item.rights.closesAt && now >= item.rights.closesAt) return { ok: false, reason: 'expired' };
  return geoAllows(item.geo, place) ? { ok: true } : { ok: false, reason: 'region' };
};

export const describeGeo = (policy: GeoPolicy | undefined): LText => {
  if (!policy?.allow?.length && !policy?.block?.length) return { en: 'Worldwide', st: 'Lefats’e lohle' };
  const names = (c: string[] | undefined, l: 'en' | 'st') =>
    (c ?? []).map((x) => { const n = placeName(x); return (l === 'st' && n.st) || n.en; }).join(', ');
  const line = (l: 'en' | 'st') => [
    policy.allow?.length ? `${l === 'en' ? 'Only' : 'Feela'}: ${names(policy.allow, l)}` : '',
    policy.block?.length ? `${l === 'en' ? 'Not in' : 'Eseng'}: ${names(policy.block, l)}` : '',
  ].filter(Boolean).join(' · ');
  return { en: line('en'), st: line('st') };
};
