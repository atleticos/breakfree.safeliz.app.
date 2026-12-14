import { describe, expect, it } from 'vitest';
import { workoutRewardPatch } from '@/components/ces/workout-rewards';
import { programPlansFor, planMinutes } from '@/components/ces/program-routines';

describe('daily workout rewards', () => {
  it('awards 150 XP for each of the first two routines of a day and nothing for the third', () => {
    let p = { xp: 0, coins: 0, lessons: [] as number[] };
    for (const expected of [150, 300, 300]) { p = { ...p, ...workoutRewardPatch(p) }; expect(p.xp).toBe(expected); }
  });
});
describe('level intensity', () => {
  it('Intermedio and Avanzado strength days last about 40 minutes', () => {
    for (const li of [2, 3]) { const p = programPlansFor(1, 'none')[li]!; for (const d of [1, 2]) expect(planMinutes(p.exercises.filter(e => e.day === d))).toBeGreaterThanOrEqual(38); }
  });
  it('Inicial stays around 15 minutes', () => {
    expect(planMinutes(programPlansFor(1, 'none')[0]!.exercises.filter(e => e.day === 1))).toBeLessThanOrEqual(17);
  });
});
