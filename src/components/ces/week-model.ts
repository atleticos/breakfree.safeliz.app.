import type { DayRecord } from './model';

export type WeekAccess = {
  week: number;
  available_at: string;
  completed_at: string | null;
};

export function dayReady(record: DayRecord) {
  const indexes = record.routine === 'upper' ? [1] : record.routine === 'lower' ? [0, 2] : [0, 1, 2];
  return (
    record.water >= 8 &&
    record.fruit >= 3 &&
    record.sleep > 0 &&
    (record.rest === true || indexes.every(i => [1, 2, 3].every(s => record.completed.includes(`${i}-${s}`))))
  );
}

export function weekAvailable(access: WeekAccess[], week: number) {
  void access; return week >= 1 && week <= 10;
}

export function unlockDate(access: WeekAccess[], week: number) {
  // If the week is already known to the server, use its actual unlock date
  const current = access.find(row => row.week === week);
  if (current) return new Date(current.available_at);
  
  // Predict only; later-week access still requires server confirmation.
  const previous = access.find(row => row.week === week - 1);
  return previous ? new Date(Date.parse(previous.available_at) + 6 * 86400000) : null;
}
