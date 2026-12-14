import { useAccountSettings } from './account-settings';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { CalendarDays, Dumbbell, Heart, Leaf, BookOpen, TrendingUp, LockKeyhole, Zap, Play, ArrowRight, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DailyProgressProvider, useCES } from './provider';
import { dayKey, readDay } from './daily-model';
import { dayActivityStatus } from './day-activity-status';
import { DayMedalCheck, medalLabels } from './day-medal';
import { DayWorkout } from './day-workout';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { HabitCards } from './trackers';
import { useWeekAccess } from './week-access';
import { weekAvailable } from './week-model';
import { DailyReading } from './daily-reading';
import training from '@/assets/training.webp';
import reading from '@/assets/week-reader-1.webp';
import meal from '@/assets/meal.webp';
import { programContentFor } from './program-content';

const weekdays=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
import { useNavigate } from '@tanstack/react-router';
export function ProgramDays({week}:{week:number}) {const {settings,t}=useAccountSettings();
 const {progress}=useCES();const [day,setDay]=useState(1);const [open,setOpen]=useState<null|'workout'|'read'>(null);const navigate=useNavigate();
 const {access}=useWeekAccess();const key=dayKey(week,day);const record=readDay(progress,key);const locked=!weekAvailable(access,week);const content=programContentFor(week,day);
 return <div className="program-days">
   {!locked&&<DailyProgressProvider day={key} key={key}><HabitCards compact includeWellness strength={record.completed.length}/></DailyProgressProvider>}
   <h3 className="day-today-heading">{t("Hoy")}</h3>
   <div className="calendar-day-grid" aria-label={t(`Días de la semana ${week}`)}>
    {weekdays.map((label,index)=>{const entry=readDay(progress,dayKey(week,index+1));const status=dayActivityStatus(entry,week,index+1);const medal=locked?null:status.medal;const description=medal?t(medalLabels[medal]):entry.dayComplete?t('Día completado'):t('Sin actividades completadas');return <Button key={label} variant={day===index+1?'default':'outline'} className="calendar-day" aria-pressed={day===index+1} aria-label={`${t('Día')} ${index+1} · ${t(label)} · ${description}`} title={description} onClick={()=>setDay(index+1)}><small title={t(label)}>{t(label).slice(0,2)}</small><span className="calendar-day-face"><strong>{index+1}</strong></span><span className="calendar-day-status">{locked?<LockKeyhole size={12}/>:status.flame?<DayMedalCheck/>:<span className="calendar-day-dot"/>}</span></Button>})}
   </div>
   <div className="day-overview"><span><CalendarDays size={18}/>  {t("Semana")} {week} · {t(weekdays[day-1])}  {t("· Día")} {day}</span></div>
    {locked ? <div className="locked-week"><LockKeyhole size={26}/><h3>{t("Tu siguiente desafío")}</h3><p>{t("Esta semana se desbloquea seis días después del inicio de la semana anterior.")}</p></div> : <>
      <Button variant="ghost" className="day-card-button read-card" onClick={()=>setOpen('read')}><img loading="eager" decoding="async" src={reading} alt=""/><span className="banner-shade"/><span className="day-card-copy"><strong><BookOpen size={18}/> {t(content.title)}</strong><span>{t('Lectura y preguntas clave del día')}</span><small>{t('Día')} {content.absoluteDay} · +20 XP</small></span><ArrowRight size={20}/></Button>
      <Button variant="ghost" className="day-card-button workout-card" onClick={()=>setOpen('workout')}><img loading="eager" decoding="async" src={training} alt="" width={1536} height={1024}/><span className="banner-shade"/><span className="day-card-copy"><strong><Dumbbell size={18}/> {t('Entrenamiento del día')}</strong><span>{record.completed.length}/9 {t('series')} · +150 XP</span><small>{t('Día')} {(week-1)*7+day} · {t('Elige nivel y material')}</small></span><ArrowRight size={20}/></Button>
      <Button variant="ghost" className="day-card-button food-card" onClick={()=>{setOpen(null);void navigate({to:'/cliente/nutricion'});}}><img loading="eager" decoding="async" src={meal} alt=""/><span className="banner-shade"/><span className="day-card-copy"><strong><Leaf size={18}/> {t('Registrar comidas')}</strong><span>{t('Nutrición')} · {t('Día')} {(week-1)*7+day}</span><small>+10 XP {t('por comida')}</small></span><ArrowRight size={20}/></Button>
      <Dialog open={open!==null} onOpenChange={o=>!o&&setOpen(null)}><DialogContent className={`day-activity-dialog reading-fullscreen${open==='workout'?' workout-full':' reading-page'}`}><DialogTitle className="sr-only">{t(open==='read'?'PÍLDORA BREAK FREE':'Entrenamiento del día')}</DialogTitle><DialogDescription className="sr-only">{t('Semana')} {week} · {t('Día')} {day}</DialogDescription>{open==='workout'&&typeof document!=='undefined'&&createPortal(<button type="button" className="reading-back workout-back-fixed" aria-label={t('Volver')} onClick={()=>setOpen(null)}><ArrowLeft size={26} strokeWidth={2.25}/></button>,document.body)}<DailyProgressProvider day={key} key={key}>{open==='read'?<DailyReading week={week} day={day} onBack={()=>setOpen(null)}/>:<DayWorkout week={week} day={day}/>}</DailyProgressProvider></DialogContent></Dialog>

   </>}
 </div>;
}
