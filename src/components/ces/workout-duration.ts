type DurationExercise = {
  reps: number;
  rest: number;
  time?: number;
  sets?: number;
  mode?: 'reps' | 'time';
  prescribed?: { reps: number; rest: number }[];
};

/** Three seconds per rep, as in calorie estimates, plus rests except the final set. */
export function estimatedWorkoutMinutes(exercises: DurationExercise[]) {
  const sets = exercises.flatMap(exercise =>
    Array.from({ length: exercise.sets ?? 3 }, (_, index) => {
      const prescribed = exercise.prescribed?.[index];
      const active = exercise.mode === 'time'
        ? prescribed?.reps ?? exercise.time ?? 0
        : (exercise.time && exercise.time > 0 ? exercise.time : (prescribed?.reps ?? exercise.reps) * 3);
      return { active: Math.max(0, active), rest: Math.max(0, prescribed?.rest ?? exercise.rest) };
    }),
  );
  const seconds = sets.reduce((total, set, index) => total + set.active + (index < sets.length - 1 ? set.rest : 0), 0);
  return Math.ceil(seconds / 60);
}