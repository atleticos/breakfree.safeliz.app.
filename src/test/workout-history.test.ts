import {describe,it,expect} from 'vitest';
import {logStats,setCalories,previousExercise,embedVideo,safeVideoUrl} from '../components/ces/workout-history-model';
import type {WorkoutLog} from '../components/ces/model';
const log:WorkoutLog={counts:[2],exercises:[{name:'Sentadilla'}],sets:{'0-1':{kg:12,reps:10,time:0,done:true},'0-2':{kg:14,reps:12,time:0,done:true},'0-3':{kg:90,reps:20,time:0,done:true}}};
describe('workout history',()=>{
it('uses completed active sets',()=>expect(logStats(log)).toMatchObject({sets:2,reps:22,volume:288}));
it('uses earlier sessions only',()=>{const h=[{day:'w1-d1',logId:'one',log}];expect(previousExercise(h,'w1-d1','Sentadilla')).toBeNull();expect(previousExercise(h,'w1-d2','Sentadilla')?.rows.length).toBe(2);});
it('energy increases with duration and load',()=>{const r={kg:0,reps:10,time:0,done:true};expect(setCalories('Sentadilla',{...r,kg:30},70)).toBeGreaterThan(setCalories('Sentadilla',r,70));expect(setCalories('Sentadilla',{...r,time:60},70)).toBeGreaterThan(setCalories('Sentadilla',r,70));});
it('rejects unsafe video protocols',()=>{expect(safeVideoUrl('javascript:alert(1)')).toBe('');expect(embedVideo('https://youtu.be/abcdefghijk')).toContain('youtube-nocookie');});
});
