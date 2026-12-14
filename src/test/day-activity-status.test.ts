import { describe,it,expect } from 'vitest';
import { dayActivityStatus } from '@/components/ces/day-activity-status';
import { readDay,dayKey } from '@/components/ces/daily-model';
import { initialProgress,type DayRecord } from '@/components/ces/model';
const empty=readDay(initialProgress,'w1-d1');
const sets=[0,1,2].flatMap(i=>[1,2,3].map(s=>`${i}-${s}`));
const food={id:'1',name:'Manzana',meal:'Merienda',kcal:52,protein:0,carbs:14,fat:0,grams:100,source:'manual' as const};
describe('day activity medals',()=>{
 it('has no medal before activity, does not count rest, scans without saved food, or unrelated markers',()=>{expect(dayActivityStatus({...empty,rest:true,meals:3,lessons:[-2,1002]},1,1).medal).toBe(null);});
 it('requires every exact workout set and handles legacy upper/lower routines',()=>{expect(dayActivityStatus({...empty,completed:sets.slice(0,8)},1,1).medal).toBe(null);expect(dayActivityStatus({...empty,completed:Array(9).fill('0-1')},1,1).medal).toBe(null);expect(dayActivityStatus({...empty,completed:sets},1,1).medal).toBe('workout');expect(dayActivityStatus({...empty,routine:'upper',completed:['1-1','1-2','1-3']},1,1).workout).toBe(true);});
 it('derives one, two and three activity coins and restores them after serialisation',()=>{const records:DayRecord[]=[{...empty,lessons:[1001]},{...empty,foods:[food]},{...empty,completed:sets,lessons:[1001]},{...empty,lessons:[1001],foods:[food]},{...empty,completed:sets,foods:[food]},{...empty,completed:sets,lessons:[1001],foods:[food]}];expect(records.map(r=>dayActivityStatus(JSON.parse(JSON.stringify(r)),1,1).medal)).toEqual(['reading','food','lightning','lightning','lightning','crown']);});
 it('keeps activities scoped to week/day and does not modify progress',()=>{const record={...empty,lessons:[1010],foods:[food]};const progress={...initialProgress,days:{[dayKey(2,3)]:record}};const before=JSON.stringify(progress);expect(dayActivityStatus(readDay(progress,dayKey(2,3)),2,3).medal).toBe('lightning');expect(dayActivityStatus(readDay(progress,dayKey(2,4)),2,4).medal).toBe(null);expect(JSON.stringify(progress)).toBe(before);});
 it('keeps a flame for logged activity or an already completed day, and restores visuals on correction',()=>{expect(dayActivityStatus({...empty,dayComplete:true},1,1).flame).toBe(true);expect(dayActivityStatus({...empty,foods:[food]},1,1).flame).toBe(true);expect(dayActivityStatus({...empty,foods:[]},1,1).flame).toBe(false);});
 it('counts a finished session with two-set exercises or the day-7 walk, but not an unfinished log',()=>{expect(dayActivityStatus({...empty,workoutLogs:{'walk-w1-d7':{sets:{'0-1':{kg:0,reps:0,time:1800,done:true}},completedAt:'2026-12-04T10:00:00Z'}}},1,7).workout).toBe(true);expect(dayActivityStatus({...empty,workoutLogs:{x:{sets:{},completedAt:''}}},1,1).workout).toBe(false);});
});
