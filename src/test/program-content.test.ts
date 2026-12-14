import { describe, expect, it } from 'vitest';
import { currentProgramContent, dailyProgramContent, programContentFor } from '@/components/ces/program-content';
import { notificationDue } from '@/components/ces/daily-notifications';

describe('official 70-day program', () => {
  it('contains ten complete weeks with stable day mapping', () => {
    expect(dailyProgramContent).toHaveLength(70);
    expect(new Set(dailyProgramContent.map(item => item.week))).toEqual(new Set([1,2,3,4,5,6,7,8,9,10]));
    expect(programContentFor(10, 7)?.absoluteDay).toBe(70);
    expect(programContentFor(1, 1)?.title).toBe('El porqué del cambio');
  });
  it('selects content by elapsed local calendar day and caps at day 70', () => {
    expect(currentProgramContent(new Date(2026, 9, 1), new Date(2026, 9, 8))?.absoluteDay).toBe(8);
    expect(currentProgramContent(new Date(2026, 0, 1), new Date(2027, 0, 1))?.absoluteDay).toBe(70);
  });
  it('only considers the notification due after its configured time once per day', () => {
    const now = new Date(2026, 9, 6, 9, 0);
    expect(notificationDue('09:00', null, now)).toBe(true);
    expect(notificationDue('10:00', null, now)).toBe(false);
    expect(notificationDue('09:00', '2026-10-6', now)).toBe(false);
  });
});