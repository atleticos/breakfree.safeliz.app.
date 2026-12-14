import type { Progress } from './model';
import type { CelebrationEvent } from './celebration';
import { dayKey, readDay } from './daily-model';
export function milestoneCelebration(before:Progress,after:Progress):CelebrationEvent|null {
 const complete=(p:Progress,w:number,d:number)=>readDay(p,dayKey(w,d)).dayComplete===true;
 const weeks=Array.from({length:10},(_,i)=>i+1).filter(w=>Array.from({length:7},(_,i)=>i+1).every(d=>complete(after,w,d))&&!Array.from({length:7},(_,i)=>i+1).every(d=>complete(before,w,d)));
 const day70=!complete(before,10,7)&&complete(after,10,7);
 const day30=!complete(before,5,2)&&complete(after,5,2);
 const week=weeks.at(-1);
 if(!day30&&!day70&&!week)return null;
 const title=day70?'¡Día 70 conseguido!':day30?'¡Día 30 conseguido!':'¡Semana completada!';
 const message=day70?'Has llegado al día 70. Quédate con lo que te hace bien y sigue a tu ritmo.':day30?'Día 30: pequeños pasos, una constancia que se nota.': 'Siete días de cuidado personal. Reconoce tu esfuerzo y sigue a tu ritmo.';
 return {message,goal:true,xp:Math.max(0,after.xp-before.xp),milestone:true,title,...(week?{week}:{})};
}
export function activityCelebration(before:Progress,after:Progress):CelebrationEvent|null{
 const milestone=milestoneCelebration(before,after);if(milestone)return milestone;
 const keys=Object.keys(after.days??{});const changed=keys.find(k=>JSON.stringify(before.days?.[k])!==JSON.stringify(after.days?.[k]));
 const a=changed?before.days?.[changed]:before;const b=changed?after.days?.[changed]:after;if(!b)return null;const xp=Math.max(0,after.xp-before.xp);
 const goals=[['water',8,'¡Completaste tu objetivo de agua!'],['fruit',3,'¡Completaste tus porciones de fruta!'],['steps',8000,'¡Alcanzaste tu objetivo de pasos!']] as const;
 for(const [key,max,message] of goals){if((a?.[key]??0)<max&&b[key]>=max)return {message,goal:true,xp};}
 if(!a?.dayComplete&&b.dayComplete)return {message:'¡Completaste tu día de bienestar!',goal:true,xp};
 for(const [key,label] of [['water','Un vaso más para cuidarte.'],['fruit','¡Una porción que suma bienestar!'],['steps','Cada paso cuenta. ¡Sigue así!'],['sleep','Descanso registrado. Cuidarte también es descansar.'],['sun','¡Sumaste tiempo al aire libre!'],['meals','¡Tu comida quedó registrada!']] as const){if(b[key]>(a?.[key]??0))return {message:label,goal:false,xp};}
 if(b.completed.length>(a?.completed.length??0))return {message:'¡Otra serie conseguida!',goal:false,xp};
 if(b.lessons.length>(a?.lessons.length??0))return {message:'¡Aprender también es avanzar!',goal:false,xp};
 if(b.period!==a?.period&&b.period)return {message:'Registro privado guardado. ¡Bien por cuidarte!',goal:false,xp};
 return null;
}