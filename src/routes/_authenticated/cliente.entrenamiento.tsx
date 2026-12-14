import { createFileRoute } from '@tanstack/react-router';
import { Workout } from '@/components/ces/workout';
import { metadata } from '@/components/ces/model';
export const Route=createFileRoute('/_authenticated/cliente/entrenamiento')({head:()=>metadata('Entrenamiento','Entrenamiento: tu espacio de bienestar en CES / Break Free.'),component:Workout});
