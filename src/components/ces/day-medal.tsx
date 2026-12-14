import { Check } from 'lucide-react';
export const medalLabels={workout:'Entrenamiento completado',reading:'Lectura completada',food:'Comida registrada',lightning:'Dos actividades completadas',crown:'Tres actividades completadas'} as const;
/** Green check disc shown under a completed day. */
export function DayMedalCheck(){
 return <span className="day-medal day-medal-check" aria-hidden="true"><Check/></span>;
}
