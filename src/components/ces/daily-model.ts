import type { DayRecord, Progress } from './model';

export function dayKey(week: number, day: number) { return `w${week}-d${day}`; }
export function readDay(progress: Progress, key: string): DayRecord {
  const existing = progress.days?.[key];
  if (existing) return existing;
  const empty: DayRecord = { water: 0, fruit: 0, steps: 0, sleep: 0, sleepQuality: 'Sin registrar', sun: 0, completed: [], lessons: [], meals: 0, period: '', weight: progress.weight, posts: [], routine: 'full' };
  if (key !== 'w3-d1') return empty;
  return { ...empty, water: progress.water, fruit: progress.fruit, steps: progress.steps, sleep: progress.sleep, sleepQuality: progress.sleepQuality ?? 'Bien', sun: progress.sun, completed: progress.completed, lessons: progress.lessons, meals: progress.meals, period: progress.period, weight: progress.weight, posts: progress.posts };
}
export function dayPatch(progress: Progress, key: string, value: Partial<Progress>): Partial<Progress> {
  const { xp, coins, days: _days, ...daily } = value;
  const before=readDay(progress,key);const now=new Date();const stamp=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  const record = { ...before, ...daily, calendar_date:before.calendar_date??stamp, recorded_habits:{...before.recorded_habits,...(value.water===undefined?{}:{water:true}),...(value.sleep===undefined?{}:{sleep:true})} };
  return { ...(key === 'w3-d1' ? daily : {}), ...(xp === undefined ? {} : { xp }), ...(coins === undefined ? {} : { coins }), days: { ...progress.days, [key]: record } };
}