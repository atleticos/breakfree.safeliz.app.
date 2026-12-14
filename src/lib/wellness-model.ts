import { z } from 'zod';
import { DEFAULT_METRICS, EXTRA_METRICS, type Def } from './body-metric-definitions';
export const WELLNESS_METRICS: Def[] = [...DEFAULT_METRICS, ...EXTRA_METRICS.filter(m => ['height','glucose','oxygen','sleep_hours'].includes(m.id)),
 {id:'water_liters',label:'Agua por día',unit:'L'}, {id:'exercise_minutes',label:'Ejercicio diario',unit:'min',step:1}, {id:'sitting_hours',label:'Tiempo sentado al día',unit:'h'}];
export const COMPOSITION = ['weight','bmi','body_fat','waist','muscle_mass','visceral_fat','bmr'];
export const VITALS = ['blood_pressure','heart_rate','glucose','oxygen'];
export type MetricEntry = {id:string;metric:string;value:number;value2:number|null;measured_on:string};
export const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(d=>{const x=new Date(d+'T12:00:00Z'); return Number.isFinite(x.getTime())&&x.toISOString().slice(0,10)===d;},'Fecha no válida');
export const metricSchema = z.object({metric:z.string().refine(id=>WELLNESS_METRICS.some(m=>m.id===id)),value:z.number().finite().min(0).max(99999),value2:z.number().finite().min(0).max(99999).nullable()}).refine(x=>x.metric!=='blood_pressure'||x.value2!==null,'Falta la diastólica');
export const measuresSchema=z.object({memberId:z.string().uuid(),date:dateSchema,entries:z.array(metricSchema).min(1).max(20)}).refine(x=>new Set(x.entries.map(e=>e.metric)).size===x.entries.length);
export const waterGoal = (weight:number|undefined|null) => weight && weight>0 ? Math.round(weight*0.035*10)/10 : null;
export const bmi = (weight:number|undefined,height:number|undefined) => weight && height && height>0 ? Math.round(weight/(height/100)**2*10)/10 : null;
export const bmiState = (value:number) => value<18.5?'Bajo peso':value<25?'Normal':value<30?'Sobrepeso':'Obesidad';
export function weightGoalProgress(initial:number,current:number,target:number) {if(initial===target)return current===target?100:0; return Math.max(0,Math.min(100,(current-initial)/(target-initial)*100));}
export function latest(entries:MetricEntry[],metric:string) { return entries.filter(e=>e.metric===metric).sort((a,b)=>a.measured_on.localeCompare(b.measured_on)).at(-1); }
export function dailyStats(entries:MetricEntry[],metric:string,low:number,high=Infinity) {const days=new Map<string,MetricEntry>(); for(const e of entries.filter(e=>e.metric===metric))days.set(e.measured_on,e);const rows=[...days.values()].sort((a,b)=>a.measured_on.localeCompare(b.measured_on));return {rows,count:rows.length,mean:rows.length?rows.reduce((s,e)=>s+e.value,0)/rows.length:null,met:rows.filter(e=>e.value>=low&&e.value<=high).length};}
export const CERTIFICATION_STEPS=['Prealta','Ficha','Revisión','Contrato y firma','Formación y examen','Foto','Kit','Pedido inicial','Consultor oficial'];
export function canCertify(completed:number,next:number,notes:string){return next===completed+1&&next<=9&&notes.trim().length>=3;}
export function stockAfter(quantity:number,delta:number){if(!Number.isInteger(delta)||delta===0||quantity+delta<0)throw new Error('Stock insuficiente o movimiento no válido');return quantity+delta;}
export function goalState(value:number|null,target:number){return value===null?'Sin datos':value>=target?'Cumple':'Por debajo';}
