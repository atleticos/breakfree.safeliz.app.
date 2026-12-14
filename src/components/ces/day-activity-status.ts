import type { DayRecord } from './model';
export type DayMedal = 'workout' | 'reading' | 'food' | 'lightning' | 'crown' | null;
// Derived from existing day records only; medals never award points or change completion rules.
export function dayActivityStatus(record:DayRecord,week:number,day:number){
 const indexes=record.routine==='upper'?[1]:record.routine==='lower'?[0,2]:[0,1,2];
 // A finished session log (any number of sets, or the day-7 walk check) counts; legacy three-set records still count.
 const workout=Object.values(record.workoutLogs??{}).some(l=>!!l.completedAt)||indexes.every(i=>[1,2,3].every(s=>record.completed.includes(`${i}-${s}`)));
 const reading=record.lessons.includes(1000+(week-1)*7+day);
 const food=(record.foods?.length??0)>0;
 const count=Number(workout)+Number(reading)+Number(food);
 const medal:DayMedal=count===3?'crown':count===2?'lightning':workout?'workout':reading?'reading':food?'food':null;
 return {workout,reading,food,count,medal,flame:count>0||record.dayComplete===true};
}
