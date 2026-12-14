import { describe, expect, it } from 'vitest';
import { initialProgress } from '@/components/ces/model';
import { dayPatch, readDay } from '@/components/ces/daily-model';

describe('program day records', () => {
 it('preserves legacy records on the current day only', () => {
  expect(readDay(initialProgress, 'w3-d1').water).toBe(0);
  expect(readDay(initialProgress, 'w3-d2').water).toBe(0);
 });
 it('isolates habits and routine choices and keeps account rewards', () => {
  const first = { ...initialProgress, ...dayPatch(initialProgress, 'w3-d1', { water: 4, routine: 'upper' }) };
  const second = { ...first, ...dayPatch(first, 'w3-d2', { water: 2, completed: ['0-1'], xp: first.xp + 10 }) };
  expect(readDay(second, 'w3-d1').water).toBe(4);
  expect(readDay(second, 'w3-d1').routine).toBe('upper');
  expect(readDay(second, 'w3-d2').water).toBe(2);
  expect(readDay(second, 'w3-d1').completed).toEqual([]);
  expect(second.xp).toBe(initialProgress.xp + 10);
 });
});
it('dates new daily updates without fabricating old history',()=>{
 const patch=dayPatch(initialProgress,'w1-d1',{water:3});
 expect(patch.days?.['w1-d1']?.calendar_date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
 expect(readDay(initialProgress,'w1-d2').calendar_date).toBeUndefined();
 const older={...initialProgress,days:{'w1-d1':{...readDay(initialProgress,'w1-d1'),calendar_date:'2026-10-01'}}};
 expect(dayPatch(older,'w1-d1',{water:4}).days?.['w1-d1']?.calendar_date).toBe('2026-10-01');
});

it('syncs only explicitly recorded habits, including intentional zero',()=>{
 expect(dayPatch(initialProgress,'w1-d1',{fruit:1}).days?.['w1-d1']?.recorded_habits).toEqual({});
 expect(dayPatch(initialProgress,'w1-d1',{water:0}).days?.['w1-d1']?.recorded_habits).toEqual({water:true});
 expect(dayPatch(initialProgress,'w1-d1',{sleep:8}).days?.['w1-d1']?.recorded_habits).toEqual({sleep:true});
});
