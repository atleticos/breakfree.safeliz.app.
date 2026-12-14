/** Day-scoped workout reward markers: up to two rewarded routines per day, 150 XP and 20 coins each. */
export const WORKOUT_XP = 150, WORKOUT_COINS = 20;
export const WORKOUT_MARKERS = [-2, -3] as const;
/** Lessons patch that awards the next free daily slot, or null when both daily routines were already rewarded. */
export function nextWorkoutReward(lessons: number[]): number[] | null {
  const free = WORKOUT_MARKERS.find(m => !lessons.includes(m));
  return free === undefined ? null : [...lessons, free];
}
/** XP, coins and lessons fields for completing a routine (unchanged when the daily cap is reached). */
export function workoutRewardPatch(p: { xp: number; coins: number; lessons: number[] }) {
  const lessons = nextWorkoutReward(p.lessons);
  return lessons ? { xp: p.xp + WORKOUT_XP, coins: p.coins + WORKOUT_COINS, lessons } : {};
}
