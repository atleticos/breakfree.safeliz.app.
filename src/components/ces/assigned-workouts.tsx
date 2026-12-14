import { lazy, Suspense, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Dumbbell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import training from '@/assets/training.webp';
import { DailyProgressProvider, useCES } from './provider';
import { useAccountSettings } from './account-settings';
import { myPlansOptions, type WorkoutPlan } from './plans-data';
import { videoExercisesForDay, planSessionExercises } from './workout-plan-days';
import { dayKey } from './daily-model';
const WorkoutLauncher = lazy(() => import('./workout-launcher').then(module => ({ default: module.WorkoutLauncher })));
export function AssignedWorkouts({week,day}:{week:number;day:number}) {
 const {user}=useCES();const {t}=useAccountSettings();const {data:plans=[],isPending,error,refetch}=useQuery(myPlansOptions(user?.id??null));const [selected,setSelected]=useState<{plan:WorkoutPlan;day:number}|null>(null);
 if(error)return <p role="alert">{t('No se pudieron cargar los planes.')}<Button variant="ghost" size="sm" onClick={()=>void refetch()}>{t('Reintentar')}</Button></p>;if(isPending||!plans.length)return null;
 return <section className="program-assigned-workouts"><h2><Dumbbell size={20}/>{t('Mis rutinas asignadas')}</h2><div className="program-assigned-track">{plans.map(plan=><article className="program-assigned-plan" key={plan.id}><img loading="lazy" decoding="async" src={training} alt=""/><div><h3>{plan.title}</h3><small>{plan.days} {t('días por semana')} · {t(plan.level)}</small><div className="program-assigned-days">{Array.from({length:plan.days},(_,i)=><Button key={i} size="sm" variant="outline" disabled={!videoExercisesForDay(plan,i+1).length} aria-label={`${t('Abrir rutina')} ${plan.title} · ${t('Día')} ${i+1}`} onClick={()=>setSelected({plan,day:i+1})}>{t('Día')} {i+1}</Button>)}</div></div></article>)}</div><Dialog open={!!selected} onOpenChange={open=>{if(!open)setSelected(null);}}><DialogContent className="workout-routine-dialog"><button type="button" className="routine-dialog-back" aria-label={t('Volver')} onClick={()=>setSelected(null)}><ArrowLeft size={24} strokeWidth={2.25}/></button><DialogTitle>{selected?.plan.title}</DialogTitle><DialogDescription>{t('Día')} {selected?.day}</DialogDescription>{selected&&<DailyProgressProvider day={dayKey(week,day)}><Suspense fallback={<p role="status">{t('Cargando…')}</p>}><WorkoutLauncher key={`${selected.plan.id}-${selected.day}`} title={selected.plan.title} logId={`coach-${selected.plan.id}-d${selected.day}`} exercises={planSessionExercises(selected.plan,selected.day)} level={selected.plan.level} coverKey={`plan:${selected.plan.id}`}/></Suspense></DailyProgressProvider>}</DialogContent></Dialog></section>;
}
