import { describe, it, expect } from 'vitest';
import catalog from '@/components/ces/movekit-catalog.json';
import { programPlans, programPlansFor, planMinutes, dayFocusOf, WALK_NAME, materialStock, bandSlugs, type ProgramMaterial } from '@/components/ces/program-routines';
import { MOVEKIT_BASE } from '@/components/ces/exercise-catalog';

const materials: ProgramMaterial[] = ['none', 'miniband', 'bands', 'weights'];
const stock = new Map((catalog as string[][]).map(x => [`${MOVEKIT_BASE}/${x[0]}.mp4`, x]));
const slug = (url?: string) => url?.replace(`${MOVEKIT_BASE}/`, '').replace('.mp4', '') ?? '';
const all = () => materials.flatMap(m => Array.from({ length: 10 }, (_, w) => programPlansFor(w + 1, m).map(p => ({ m, w: w + 1, p })))).flat();

describe('official program rules', () => {
  it('every week has 7 days split legs, upper, stretch, legs, upper, stretch, walk', () => {
    expect(Array.from({ length: 7 }, (_, i) => dayFocusOf(i + 1))).toEqual(['legs', 'upper', 'stretch', 'legs', 'upper', 'stretch', 'walk']);
    for (const { p } of all()) expect(new Set(p.exercises.map(e => e.day))).toEqual(new Set([1, 2, 3, 4, 5, 6, 7]));
  });
  it('four levels and four materials every week', () => {
    for (let w = 1; w <= 10; w++) for (const m of materials) expect(programPlansFor(w, m).map(p => p.level)).toEqual(['Inicial', 'Principiante', 'Intermedio', 'Avanzado']);
  });
  it('day 7 is a 30-minute walk without video', () => {
    for (const { p } of all()) { const d7 = p.exercises.filter(e => e.day === 7); expect(d7).toHaveLength(1); expect(d7[0]!.name).toBe(WALK_NAME); expect(d7[0]!.videoUrl).toBeUndefined(); expect(d7[0]!.sets[0]!.reps).toBe(1800); }
  });
  it('days 1-6 start with a light mobility warm-up and never with a strength exercise', () => {
    for (const { p } of all()) for (let d = 1; d <= 6; d++) { const first = stock.get(p.exercises.find(e => e.day === d)!.videoUrl!)!; expect(first[5]).toBe('Salud y movilidad'); expect(first[3]).toBe('Sin material'); }
  });
  it('strength and stretch days end with 30-second stretches', () => {
    for (const { p } of all()) for (let d = 1; d <= 6; d++) { const last = p.exercises.filter(e => e.day === d).at(-1)!; expect(last.mode).toBe('time'); expect(last.sets.every(s => s.reps === 30)).toBe(true); expect(stock.get(last.videoUrl!)![5]).toBe('Salud y movilidad'); }
  });
  it('never more than 3 sets, and 2 sets below Intermedio', () => {
    for (const { p } of all()) for (const e of p.exercises) { expect(e.sets.length).toBeLessThanOrEqual(3); if (p.level === 'Inicial' || p.level === 'Principiante') expect(e.sets.length).toBeLessThanOrEqual(2); }
  });
  it('Inicial sessions last about 15 minutes in week 1', () => {
    for (const m of materials) for (let d = 1; d <= 6; d++) { const min = planMinutes(programPlansFor(1, m)[0]!.exercises.filter(e => e.day === d)); expect(min).toBeGreaterThanOrEqual(14); expect(min).toBeLessThanOrEqual(18); }
  });
  it('one-sided exercises always appear for both sides in a row', () => {
    for (const { p } of all()) p.exercises.forEach((e, i) => { if (e.side === 1) { expect(p.exercises[i + 1]?.side).toBe(2); expect(p.exercises[i + 1]?.videoUrl).toBe(e.videoUrl); } if (e.side === 2) expect(p.exercises[i - 1]?.side).toBe(1); });
  });
  it('mixes only with bodyweight: never another material or the other band type', () => {
    for (const { m, p } of all()) for (const e of p.exercises) {
      if (!e.videoUrl) continue;
      const mat = stock.get(e.videoUrl)![3]!;
      expect(mat === 'Sin material' || materialStock[m].includes(mat)).toBe(true);
      if (m === 'miniband') expect(bandSlugs.bands.has(slug(e.videoUrl))).toBe(false);
      if (m === 'bands') expect(bandSlugs.miniband.has(slug(e.videoUrl))).toBe(false);
    }
  });
  it('equipment routines actually use their material on legs days', () => {
    for (const m of ['miniband', 'bands', 'weights'] as const) for (let w = 1; w <= 10; w++) for (const p of programPlansFor(w, m)) expect(p.exercises.some(e => e.day === 1 && e.videoUrl && stock.get(e.videoUrl)![3] !== 'Sin material')).toBe(true);
  });
  it('bodyweight program has no equipment and every exercise but the walk has a stock video', () => {
    for (let w = 1; w <= 10; w++) for (const p of programPlans(w)) for (const e of p.exercises) { if (e.day === 7) continue; expect(stock.has(e.videoUrl!)).toBe(true); expect(e.sets.every(s => s.kg === 0)).toBe(true); expect(stock.get(e.videoUrl!)![3]).toBe('Sin material'); }
  });
});
