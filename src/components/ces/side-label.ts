import type { SessionExercise } from './workout-session';
/** One-sided moves appear twice; the second side plays the same stock clip mirrored so both sides are shown. */
export const sideLabel = (e: Pick<SessionExercise, 'side'> | undefined, t: (s: string) => string) => e?.side ? ` · ${t(e.side === 1 ? 'Primer lado' : 'Segundo lado')}` : '';
export const mirrorClass = (e: Pick<SessionExercise, 'side'> | undefined) => e?.side === 2 ? ' video-mirrored' : '';
