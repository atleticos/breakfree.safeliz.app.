import { describe, expect, it } from 'vitest';
import { initialProgress, type Progress } from '@/components/ces/model';
import { dayKey, readDay } from '@/components/ces/daily-model';
import { milestoneCelebration } from '@/components/ces/celebration-model';
import { programPosition, weekMotivation, dayMotivation } from '@/components/ces/program-motivation';
import { translate } from '@/components/ces/translations';

function complete(p:Progress,w:number,d:number):Progress { return {...p,days:{...p.days,[dayKey(w,d)]:{...readDay(p,dayKey(w,d)),dayComplete:true}}}; }
describe('brief program milestones',()=>{
 it('requires all seven days, even when day seven was completed first',()=>{
  let before={...initialProgress};before=complete(before,1,7);
  expect(milestoneCelebration(initialProgress,before)).toBeNull();
  for(let d=1;d<6;d++)before=complete(before,1,d);
  const after=complete(before,1,6);const event=milestoneCelebration(before,after);
  expect(event?.week).toBe(1);expect(event?.xp).toBe(0);expect(event?.milestone).toBe(true);
  expect(milestoneCelebration(after,after)).toBeNull();expect(after.xp).toBe(before.xp);
 });
 it('celebrates actual program days 30 and 70, not elapsed time or unrelated counts',()=>{
  const day30=complete(initialProgress,5,2);expect(milestoneCelebration(initialProgress,day30)?.title).toBe('¡Día 30 conseguido!');
  expect(milestoneCelebration(day30,day30)).toBeNull();
  const day70=complete(initialProgress,10,7);expect(milestoneCelebration(initialProgress,day70)?.title).toBe('¡Día 70 conseguido!');
  expect(milestoneCelebration(initialProgress,complete(initialProgress,5,1))).toBeNull();
 });
 it('combines the final week and day 70 without duplicating dialogs',()=>{
  let before={...initialProgress};for(let d=1;d<7;d++)before=complete(before,10,d);
  const event=milestoneCelebration(before,complete(before,10,7));expect(event?.title).toBe('¡Día 70 conseguido!');expect(event?.week).toBe(10);
 });
 it('keeps the final program position at week 10 after completion',()=>{
  expect(programPosition([{week:10,available_at:'2026-01-01T12:00:00Z',completed_at:'2026-01-08T12:00:00Z'}],new Date('2026-02-01T12:00:00Z'))).toEqual({week:10,day:7,absoluteDay:70});
 });
 it('provides translated motivation for every week and day',()=>{
  expect(weekMotivation).toHaveLength(10);expect(dayMotivation).toHaveLength(7);
  for(const text of [...weekMotivation,...dayMotivation])expect(translate(text,'en')).not.toBe(text);
 });
});