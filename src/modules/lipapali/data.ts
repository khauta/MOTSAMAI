/** Invented clubs and results, to give the tables something to work with. */
export interface Match { id: string; home: string; away: string; score?: [number, number]; day: number; time: string; live?: number; ground: string }

export const CLUBS = ['Kingsway Rangers', 'Mohokare United', 'Highland Riders', 'Senqu Stars', 'Berea Athletic', 'Leribe Foresters'];
const [A, B, C, D, E, F] = CLUBS;

export const MATCHES: Match[] = [
  { id: 'm1', home: A, away: B, score: [1, 1], day: 0, time: '15:00', live: 63, ground: 'Town Ground' },
  { id: 'm2', home: C, away: D, day: 0, time: '17:30', ground: 'Highland Park' },
  { id: 'm3', home: E, away: F, day: 1, time: '15:00', ground: 'Plateau Field' },
  { id: 'm4', home: B, away: C, day: 7, time: '15:00', ground: 'River End' },
  { id: 'r1', home: A, away: C, score: [2, 0], day: -7, time: '15:00', ground: 'Town Ground' },
  { id: 'r2', home: B, away: E, score: [1, 0], day: -7, time: '15:00', ground: 'River End' },
  { id: 'r3', home: D, away: F, score: [3, 3], day: -6, time: '15:00', ground: 'Senqu Bank' },
  { id: 'r4', home: C, away: B, score: [2, 1], day: -14, time: '15:00', ground: 'Highland Park' },
  { id: 'r5', home: F, away: A, score: [0, 1], day: -14, time: '15:00', ground: 'Forest Road' },
  { id: 'r6', home: E, away: D, score: [2, 2], day: -13, time: '15:00', ground: 'Plateau Field' },
];

export interface Row { club: string; p: number; w: number; d: number; l: number; gf: number; ga: number; pts: number }

/** The table is always worked out from finished matches, never typed in. */
export function table(matches = MATCHES): Row[] {
  const rows = new Map(CLUBS.map((club) => [club, { club, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }]));
  for (const m of matches) {
    if (!m.score || m.live) continue;
    const sides: Array<[string, number, number]> = [[m.home, m.score[0], m.score[1]], [m.away, m.score[1], m.score[0]]];
    for (const [club, f, a] of sides) {
      const r = rows.get(club)!;
      r.p++; r.gf += f; r.ga += a;
      if (f > a) { r.w++; r.pts += 3; } else if (f === a) { r.d++; r.pts++; } else r.l++;
    }
  }
  return [...rows.values()].sort((x, y) => y.pts - x.pts || (y.gf - y.ga) - (x.gf - x.ga) || y.gf - x.gf || x.club.localeCompare(y.club));
}
