import {useEffect,useState} from 'react';
import {DailyProgressProvider} from './provider';
import {WeekAccessProvider,useWeekAccess} from './week-access';
import {programPosition} from './program-motivation';
import {dayKey} from './daily-model';
import {Habits} from './trackers';
export function CurrentDayHabits(){return <WeekAccessProvider><DatedHabits/></WeekAccessProvider>;}
function DatedHabits(){const {access,loading}=useWeekAccess();const [today,setToday]=useState<Date|null>(null);useEffect(()=>setToday(new Date()),[]);const {week,day}=programPosition(access,today);if(loading||!today)return <p>Cargando hábitos…</p>;return <DailyProgressProvider day={dayKey(week,day)}><Habits/></DailyProgressProvider>;}
