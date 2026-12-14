import { useState } from 'react';
import { useMutation,useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { saveWellness } from '@/lib/wellness.functions';
import { bmi,latest,WELLNESS_METRICS,type MetricEntry } from '@/lib/wellness-model';
import { useAccountSettings } from './account-settings';
export const localDate=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
export function MetricRecorder({memberId,entries=[],baseline=false,onSaved}:{memberId:string;entries?:MetricEntry[];baseline?:boolean;onSaved?:()=>void}){
 const {t}=useAccountSettings();const qc=useQueryClient();const fn=useServerFn(saveWellness);const [group,setGroup]=useState(0);const [date,setDate]=useState(localDate);const [values,setValues]=useState<Record<string,string>>({});
 const tabs=['Peso y Medidas','Presión, Pulso y Glucosa','Agua, Sueño y Entreno'];const ids=group===0?['weight','height','body_fat','waist','muscle_mass','visceral_fat','bmr']:group===1?['blood_pressure','heart_rate','glucose','oxygen']:['water_liters','sitting_hours','sleep_hours','exercise_minutes'];
 const num=(id:string)=>values[id]?.trim()?Number(values[id]?.replace(',','.')):undefined;
 const calculated=bmi(num('weight')??latest(entries,'weight')?.value,num('height')??latest(entries,'height')?.value);
 const save=useMutation({mutationFn:fn,onSuccess:async()=>{await Promise.all([qc.invalidateQueries({queryKey:['body-metrics',memberId]}),qc.invalidateQueries({queryKey:['client-metrics',memberId]})]);setValues({});onSaved?.();}});
 const set=(id:string,v:string)=>setValues(prev=>({...prev,[id]:v}));
 return <form className="well-form" onSubmit={e=>{e.preventDefault();const list=WELLNESS_METRICS.filter(m=>m.id!=='bmi'&&num(m.id)!==undefined).map(m=>({metric:m.id,value:num(m.id)!,value2:m.dual?num(m.id+'2')??null:null}));save.mutate({data:{memberId,date,entries:list}});}}>
 <label>{t('Fecha')}<Input type="date" required max={localDate()} value={date} onChange={e=>setDate(e.target.value)}/></label>
 <div className="well-tabs" role="tablist">{tabs.map((tab,i)=><Button key={tab} type="button" role="tab" aria-selected={group===i} variant={group===i?'default':'outline'} onClick={()=>setGroup(i)}>{t(tab)}</Button>)}</div>
 <div className="well-fields">{WELLNESS_METRICS.filter(m=>ids.includes(m.id)).map(m=><label key={m.id}>{t(m.label)} ({m.unit})<Input type="number" inputMode="decimal" step={m.step??0.1} min="0" value={values[m.id]??''} onChange={e=>set(m.id,e.target.value)}/>{m.dual&&<label>{t('Diastólica')}<Input type="number" min="0" value={values[m.id+'2']??''} onChange={e=>set(m.id+'2',e.target.value)}/></label>}</label>)}</div>
 {group===0&&<p>IMC autocalculado: <strong>{calculated??'Introduce peso y altura'}</strong></p>}
 {baseline&&<p className="well-note">Registra lo que conozcas en las tres pestañas. Los campos clínicos desconocidos pueden quedar vacíos; no reemplaza una evaluación sanitaria.</p>}
 {save.isError&&<p role="alert">{save.error.message}</p>}<Button type="submit" disabled={save.isPending||!Object.values(values).some(Boolean)}>{save.isPending?t('Guardando…'):t('Guardar medidas')}</Button>
 </form>;
}
