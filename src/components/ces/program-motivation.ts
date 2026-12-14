import type { WeekAccess } from './week-model';

export const weekMotivation = [
  'Esta semana, empieza pequeño y encuentra tu ritmo.',
  'Esta semana, escucha a tu cuerpo y disfruta de cuidarte.',
  'Esta semana, una pausa también puede ser un paso adelante.',
  'Esta semana, las pequeñas elecciones suman bienestar.',
  'Esta semana, haz un poco más fácil el hábito que quieres repetir.',
  'Esta semana, busca constancia, no perfección.',
  'Esta semana, encuentra una forma de moverte que disfrutes.',
  'Esta semana, descansar también es avanzar.',
  'Esta semana, deja espacio para respirar y recargar.',
  'Esta semana, reconoce lo que te funciona y llévalo contigo.'
];
export const dayMotivation = [
  'Un nuevo día para dar un paso a tu ritmo.',
  'Lo que repites hoy puede hacerse más fácil mañana.',
  'Cada pequeño registro cuenta, también hoy.',
  'Haz espacio para lo que te hace bien.',
  'Sigue con lo que funciona; ajusta lo que necesites.',
  'Tu ritmo importa más que hacerlo perfecto.',
  'Mira lo que has sumado y reconoce tu esfuerzo.'
];
export function programPosition(access: WeekAccess[], now: Date | null) {
  const week = access.filter(a => !a.completed_at).at(-1)?.week ?? access.at(-1)?.week ?? 1;
  const row = access.find(a => a.week === week);
  const elapsed = now && row ? Math.floor((now.getTime() - Date.parse(row.available_at)) / 86400000) + 1 : 1;
  const day = Math.max(1, Math.min(7, Number.isFinite(elapsed) ? elapsed : 1));
  return { week, day, absoluteDay: (week - 1) * 7 + day };
}
export const localDayStamp = (date: Date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;