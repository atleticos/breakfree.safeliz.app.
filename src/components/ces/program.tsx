import { useEffect, useRef, useState, type UIEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Dumbbell } from 'lucide-react';
import { playSwipeSound } from './celebration-sound';
import { useNavigate } from '@tanstack/react-router';
import { useCES } from './provider';
import { PanelTitle } from './shell';
import { WeekAccessProvider, useWeekAccess } from './week-access';
import { WeekMagazines } from './week-magazines';
import { medalLabels } from './day-medal';
import { GoldMedal } from './gold-medal';
import { dayActivityStatus } from './day-activity-status';
import { dayKey, readDay } from './daily-model';
import { useAccountSettings } from './account-settings';
import { AssignedWorkouts } from './assigned-workouts';
import { programPosition } from './program-motivation';
export function Program() { return <WeekAccessProvider><ProgramView/></WeekAccessProvider>; }
function ProgramView() {
 const { settings, t } = useAccountSettings();
 const [today, setToday] = useState<Date | null>(null);
 useEffect(() => { setToday(new Date()); const timer = setInterval(() => setToday(new Date()), 60000); return () => clearInterval(timer); }, []);
 const { access } = useWeekAccess(); const { progress } = useCES();
 const navigate = useNavigate();
 const openWeek = (week: number) => { void navigate({ to: '/cliente/programa-semana/$week', params: { week: String(week) } }); };
 const { week: currentWeek, day: currentDay, absoluteDay } = programPosition(access, today);
 const totalDays=Math.max(70,absoluteDay);
 const days=Array.from({length:totalDays},(_,i)=>{const w=Math.floor(i/7)+1,d=i%7+1;return {n:i+1,w,status:dayActivityStatus(readDay(progress,dayKey(w,d)),w,d)};});
 const strip=useRef<HTMLDivElement>(null); const lastDay=useRef(-1);
 const onDaySwipe=(e:UIEvent<HTMLDivElement>)=>{const i=Math.round(e.currentTarget.scrollLeft/56);if(lastDay.current>=0&&i!==lastDay.current)playSwipeSound();lastDay.current=i;};
 useEffect(()=>{const el=strip.current?.querySelector<HTMLElement>('[data-current-day]');const box=strip.current;if(el&&box)box.scrollLeft=el.offsetLeft-box.clientWidth/2+el.clientWidth/2;},[absoluteDay,totalDays]);
 return <><section className="weekly-movement weekly-movement-top"><PanelTitle icon={<Dumbbell size={18}/>} title={t('Tu semana en movimiento')}/><p className="program-day-count"><strong>{t('Día')} {absoluteDay}</strong></p><div className="day-strip day-carousel" ref={strip} onScroll={onDaySwipe}>{days.map(({n,w,status})=><div key={n} data-current-day={n===absoluteDay?'':undefined}><span>{t('Día')} {n}</span><Button variant="ghost" className={status.medal?'day-medal-button':n===absoluteDay?'day-today':'day-empty'} aria-label={`${t('Día')} ${n} · ${status.medal?t(medalLabels[status.medal]):t('Sin actividades completadas')}`} onClick={()=>openWeek(Math.min(w,10))}>{status.flame?<span className="day-summary-check" aria-label={t("Día completado")}><GoldMedal kind="check"/></span>:n}</Button></div>)}</div><span className="today-date"><span/>{today ? new Intl.DateTimeFormat(settings.language, {day:'numeric', month:'long'}).format(today) : ''}</span></section><div className="program-magazines-only"><WeekMagazines onOpen={openWeek}/></div><AssignedWorkouts week={currentWeek} day={currentDay}/></>;
}
