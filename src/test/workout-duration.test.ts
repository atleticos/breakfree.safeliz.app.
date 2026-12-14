import { describe, expect, it } from 'vitest';
import { estimatedWorkoutMinutes } from '../components/ces/workout-duration';
import { routineFor } from '../components/ces/routine-library';

describe('workout cover duration', () => {
  it('includes rests except after the final set', () => {
    expect(estimatedWorkoutMinutes([{ reps: 10, rest: 60, sets: 3 }])).toBe(4);
  });
  it('reflects the chosen level', () => {
    expect(estimatedWorkoutMinutes(routineFor(1, 6, 'principiante', 'dumbbells').exercises)).toBe(15);
    expect(estimatedWorkoutMinutes(routineFor(1, 6, 'avanzado', 'dumbbells').exercises)).toBe(13);
  });
  it('uses coach-prescribed timed sets and rests', () => {
    expect(estimatedWorkoutMinutes([{ reps: 0, rest: 60, time: 30, mode: 'time', sets: 2, prescribed: [{ reps: 45, rest: 90 }, { reps: 60, rest: 30 }] }])).toBe(4);
  });
  it('handles an empty routine', () => {
    expect(estimatedWorkoutMinutes([])).toBe(0);
  });
});