import { createFileRoute } from '@tanstack/react-router';
import { CurrentDayHabits } from '@/components/ces/current-day-habits';
import { metadata } from '@/components/ces/model';
export const Route=createFileRoute('/_authenticated/cliente/habitos')({head:()=>metadata('Mis hábitos','Mis hábitos: tu espacio de bienestar en CES / Break Free.'),component:CurrentDayHabits});
