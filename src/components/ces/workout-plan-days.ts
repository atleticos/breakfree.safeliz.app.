import type { PlanExercise, WorkoutPlan } from './plans-data';
import type { SessionExercise } from './workout-session';
export function planSessionExercises(plan: WorkoutPlan, day: number): SessionExercise[] {
 return exercisesForDay(plan, day).filter(e => !!e.videoUrl).map(e => ({ name:e.name, ...(e.side?{side:e.side}:{}), videoUrl:e.videoUrl??'', note:e.note, reps:e.mode==='reps'?(e.sets[0]?.reps??12):0, time:e.mode==='time'?(e.sets[0]?.reps??30):0, kg:e.sets[0]?.kg??0, rest:e.sets[0]?.rest??60, sets:e.sets.length, mode:e.mode, prescribed:e.sets }));
}

/** Legacy exercises belong to day one, never to every day. */
export function exerciseDay(exercise: PlanExercise) {
  return Number.isInteger(exercise.day) && (exercise.day ?? 0) > 0 ? exercise.day ?? 1 : 1;
}
export function exercisesForDay(plan: WorkoutPlan, day: number) {
  return plan.exercises.filter(exercise => exerciseDay(exercise) === day);
}
export function removeTrainingDay(plan: WorkoutPlan, day: number): WorkoutPlan {
  if (plan.days <= 1) return plan;
  return { ...plan, days: plan.days - 1, exercises: plan.exercises.filter(e => exerciseDay(e) !== day).map(e => ({ ...e, day: exerciseDay(e) > day ? exerciseDay(e) - 1 : exerciseDay(e) })) };
}
export function duplicateTrainingDay(plan: WorkoutPlan, day: number): WorkoutPlan {
  if (plan.days >= 7) return plan;
  return { ...plan, days: plan.days + 1, exercises: [...plan.exercises, ...exercisesForDay(plan, day).map(e => ({ ...e, day: plan.days + 1, sets: e.sets.map(s => ({ ...s })) }))] };
}/** Members only see exercises that have a loaded video. */
export function videoExercisesForDay(plan: WorkoutPlan, day: number) {
  return exercisesForDay(plan, day).filter(e => !!e.videoUrl);
}
