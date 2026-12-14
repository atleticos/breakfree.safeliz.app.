import { describe, expect, it } from 'vitest';
import { duplicateTrainingDay, exercisesForDay, removeTrainingDay, planSessionExercises } from '@/components/ces/workout-plan-days';
import type { WorkoutPlan } from '@/components/ces/plans-data';
const plan: WorkoutPlan = { id: 'test', title: 'Plan', description: '', days: 3, goal: 'Salud', level: 'Principiante', exercises: [
  { name: 'Legacy', group: 'Piernas', mode: 'reps', note: '', sets: [{ reps: 12, kg: 0, rest: 60 }] },
  { name: 'Day two', group: 'Core', day: 2, mode: 'time', note: 'Coach', videoUrl: 'https://example.org/video.mp4', sets: [{ reps: 30, kg: 0, rest: 15 }] },
] };
describe('Independent training days', () => {
  it('shares day-specific session settings between program and training', () => {
    expect(planSessionExercises(plan, 2)).toEqual([{name:'Day two', videoUrl:'https://example.org/video.mp4', note:'Coach', reps:0, time:30, kg:0, rest:15, sets:1, mode:'time', prescribed:plan.exercises[1]?.sets}]);
    expect(planSessionExercises(plan, 3)).toEqual([]);
  });
  it('keeps legacy workouts in day one and empty days empty', () => {
    expect(exercisesForDay(plan, 1).map(e => e.name)).toEqual(['Legacy']);
    expect(exercisesForDay(plan, 2).map(e => e.name)).toEqual(['Day two']);
    expect(exercisesForDay(plan, 3)).toEqual([]);
  });
  it('copies a day with independent sets and preserved instructions/media', () => {
    const copied = duplicateTrainingDay(plan, 2);
    const ex = exercisesForDay(copied, 4)[0];
    expect(ex?.videoUrl).toBe('https://example.org/video.mp4');
    if (ex?.sets[0]) ex.sets[0].reps = 45;
    expect(plan.exercises[1]?.sets[0]?.reps).toBe(30);
  });
  it('removes only the selected day and renumbers subsequent days', () => {
    const removed = removeTrainingDay(plan, 1);
    expect(removed.days).toBe(2);
    expect(exercisesForDay(removed, 1)[0]?.name).toBe('Day two');
  });
});