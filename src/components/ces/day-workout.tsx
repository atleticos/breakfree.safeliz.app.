import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { programPlansFor, mergeProgram, programMaterials, dayFocusOf, dayFocusLabel, WALK_NAME, type ProgramMaterial } from './program-routines';
import { programWeekPlansOptions } from './plans-data';
import { useAccountSettings } from './account-settings';
import { useCES } from './provider';
import { levels } from './routine-library';
import { WorkoutLauncher } from './workout-launcher';
import { workoutRewardPatch } from './workout-rewards';
import { routineCoversOptions } from './routine-covers';
import { programCover, preloadCovers } from './program-covers';
import { videoExercisesForDay, planSessionExercises } from './workout-plan-days';
import type { WorkoutPlan } from './plans-data';
import { Check, Dumbbell, Footprints } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { estimatedWorkoutMinutes } from './workout-duration';

type Pick = { level: string; li: number; plan: WorkoutPlan };
/** Day picker: material, then one routine per level; day 7 is a walk confirmed with a single check. */
export function DayWorkout({week,day}:{week:number;day:number}){
 const {t}=useAccountSettings();const {update}=useCES();
 const {data:custom}=useQuery(routineCoversOptions());const {data:rows=[]}=useQuery(programWeekPlansOptions(week));const [material,setMaterial]=useState<ProgramMaterial>('none');
 const official=material==='none'?mergeProgram(programPlansFor(week,'none'),rows):programPlansFor(week,material);
 const coverOf=(li:number,m:ProgramMaterial=material)=>(m==='none'?custom?.[`level:${levels[li]?.id}`]:undefined)??programCover(m,day,li);
 useEffect(()=>{preloadCovers(programMaterials.flatMap(m=>levels.map((_,li)=>programCover(m.id,day,li))));},[day]);
 const materialLabel=t(programMaterials.find(m=>m.id===material)?.label??'Sin material');
 const [picked,setPicked]=useState<Pick|null>(null);
 const focus=dayFocusOf(day);
 const titleFor=(label:string)=>`${t('Semana')} ${String(week).padStart(2,'0')} - ${t('Nivel').toLocaleLowerCase()} ${t(label)}`;
 if(focus==='walk')return <WalkDay week={week} day={day}/>;
 if(picked)return <div className="day-workout"><WorkoutLauncher key={`${picked.plan.id}-${material}`} title={titleFor(picked.plan.level)} logId={`plan-${picked.plan.id}-d${day}`} exercises={planSessionExercises(picked.plan,day)} cover={coverOf(picked.li)} level={picked.plan.level} material={materialLabel}/></div>;
 return <div className="day-workout"><header className="reading-cover level-picker-cover"><img src={coverOf(0)} alt="" width={800} height={500} loading="eager" fetchPriority="high" decoding="async"/><div><h2>{t('Elige tu nivel de entrenamiento')}</h2><div className="reading-cover-chips"><span>{t('Semana')} {week} · {t('Día')} {day}</span><span><Dumbbell size={13}/> {t(dayFocusLabel[focus])}</span></div></div></header>
  <div className="material-pills" role="group" aria-label={t('Material')}>{programMaterials.map(m=><button key={m.id} type="button" aria-pressed={material===m.id} onClick={()=>setMaterial(m.id)}>{t(m.label)}</button>)}</div>
  <p className="level-picker-description">{t('Elige el nivel de hoy con sinceridad, sin sobrecargar tu cuerpo para mañana. Empieza suave y sube poco a poco cuando la rutina resulte muy fácil. Si sientes dolor o fatiga excesiva, baja la intensidad.')}</p>
  {levels.map((l,li)=>{const list=official.filter(p=>p.level===l.label&&videoExercisesForDay(p,day).length);if(!list.length)return null;return <section key={l.id} className="level-row"><div className="level-cards">
   {list.map(plan=><Button key={plan.id} variant="ghost" type="button" className="level-card" onClick={()=>{update({level:l.id});setPicked({level:l.id,li,plan});}}>
    <img src={coverOf(li)} alt="" width={800} height={500} loading="eager" decoding="async"/>
    <span><strong>{titleFor(l.label)}</strong><small>{t('Día')} {day} - {videoExercisesForDay(plan,day).length} {t('ejercicios')} - ≈{estimatedWorkoutMinutes(planSessionExercises(plan,day))} {t('min')}</small></span>
   </Button>)}
  </div></section>;})}</div>;
}

/** Day 7: a 30-minute walk with no video, completed from one checklist item; rewards follow the same once-per-day marker as workouts. */
function WalkDay({week,day}:{week:number;day:number}){
 const {t}=useAccountSettings();const {progress,update}=useCES();
 const logId=`walk-w${week}-d${day}`;const log=progress.workoutLogs?.[logId];const done=!!log?.completedAt;
 function toggle(){
  const now=new Date().toISOString();const next=!done;const prize=next&&!log?.rewarded?workoutRewardPatch(progress):{};const reward='xp' in prize;
  update({completed:next?['0-1']:[],routine:'full',workoutLogs:{...progress.workoutLogs,[logId]:{...log,title:WALK_NAME,exercises:[{name:WALK_NAME,mode:'time'}],bodyWeight:progress.weight,updatedAt:now,sets:{'0-1':{kg:0,reps:0,time:1800,done:next}},counts:[1],completedAt:next?(log?.completedAt||now):'',rewarded:log?.rewarded||reward}},...prize});
 }
 return <div className="day-workout walk-day"><header className="reading-cover level-picker-cover"><img src={programCover('none',day,0)} alt="" width={800} height={500} loading="eager" fetchPriority="high" decoding="async"/><div><h2>{t(WALK_NAME)}</h2><div className="reading-cover-chips"><span>{t('Semana')} {week} · {t('Día')} {day}</span><span><Footprints size={13}/> {t('Caminata')}</span></div></div></header>
  <p className="level-picker-description">{t('Camina a paso ligero durante 30 minutos. No necesitas video: marca la casilla cuando termines.')}</p>
  <button type="button" className={`walk-check${done?' done':''}`} aria-pressed={done} onClick={toggle}><span className="walk-check-box">{done&&<Check size={18} strokeWidth={3}/>}</span><span>{t('Hice mi caminata de 30 minutos')}</span><small>+150 XP</small></button>
 </div>;
}
