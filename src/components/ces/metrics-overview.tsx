import { useRef,useState } from 'react';
import { ChevronLeft,ChevronRight,LayoutGrid } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { COMPOSITION,VITALS,WELLNESS_METRICS,type MetricEntry } from '@/lib/wellness-model';
import { metricReference,type RefContext } from '@/lib/metric-references';
import { useAccountSettings } from './account-settings';
import { metricLamina } from './metric-laminas';

const IDS=[...COMPOSITION,...VITALS];
const shown=(e:MetricEntry|undefined)=>e?`${e.value}${e.value2!==null?'/'+e.value2:''}`:'—';
const day=(d:string)=>new Date(d+'T12:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'2-digit'});
const tone=(s:string)=>/^(Normal|Ideal|Buena|Excelente)$/.test(s)?'ok':/^(Aceptable|Media|Bajo|Riesgo|Alta|Alto|Sobrepeso|Prehipertensión|Delgadez leve|Busca asesoramiento)$/.test(s)?'warn':'alert';
function change(first:MetricEntry|undefined,last:MetricEntry|undefined,unit:string){if(!first||!last||first.id===last.id)return null;const d=Math.round((last.value-first.value)*10)/10;return `${d>0?'+':d<0?'−':''}${Math.abs(d)} ${unit}`;}

/** «Mis métricas»: every measure as a small square on one screen; tapping one opens its extended detail. */
export function MetricsOverview({entries,context,onHistory}:{entries:MetricEntry[];context:RefContext;onHistory:(metric:string)=>void}){
 const {t,settings}=useAccountSettings();const [open,setOpen]=useState<string|null>(null);const touch=useRef<number|null>(null);const top=useRef<HTMLElement>(null);
 const data=IDS.map(id=>{const def=WELLNESS_METRICS.find(m=>m.id===id)!;const list=entries.filter(e=>e.metric===id);const first=list[0],last=list.at(-1);return {id,def,first,last,ref:metricReference(id,last?.value,last?.value2,context),diff:change(first,last,def.unit)};});
 const index=data.findIndex(d=>d.id===open);const current=index>=0?data[index]:undefined;
 const go=(id:string|null)=>{setOpen(id);top.current?.scrollIntoView({block:'nearest',behavior:'smooth'});};
 const move=(step:number)=>go(data[(index+step+data.length)%data.length]?.id??null);
 return <section className="metric-hub" ref={top} aria-label="Mis métricas"><div className="well-card-head"><h2>Mis métricas</h2><div className="metric-modes" role="tablist"><button role="tab" aria-selected={!current} onClick={()=>go(null)}>Resumen</button><button role="tab" aria-selected={!!current} onClick={()=>go(open??data[0]?.id??null)}>Detalle</button></div></div>
 {!current&&<><p className="well-note">Toca una medida para ver su explicación y la tabla del manual.</p><div className="metric-grid">{data.map(d=><button key={d.id} className="metric-tile" onClick={()=>go(d.id)} aria-label={`${t(d.def.label)}: ver detalle`}><span className="metric-tile-name">{t(d.def.label)}</span><strong>{shown(d.last)} <small>{d.def.unit}</small></strong>{d.last?<><span className="metric-tile-diff">{d.diff??'Sin comparativa'}</span><small>Inicio {shown(d.first)} · {day(d.first!.measured_on)}</small><small>Último · {day(d.last.measured_on)}</small></>:<small>Sin registros</small>}{d.ref.status&&<em data-tone={tone(d.ref.status)}>{d.ref.status}</em>}</button>)}</div></>}
 {current&&<article className="metric-detail" onTouchStart={e=>{touch.current=e.touches[0]?.clientX??null;}} onTouchEnd={e=>{const x=e.changedTouches[0]?.clientX;if(touch.current!==null&&x!==undefined&&Math.abs(x-touch.current)>60)move(x<touch.current?1:-1);touch.current=null;}}>
  <div className="metric-detail-nav"><Button size="icon" variant="outline" aria-label="Métrica anterior" onClick={()=>move(-1)}><ChevronLeft size={18}/></Button><div><h3>{t(current.def.label)}</h3><small>{index+1} de {data.length}</small></div><Button size="icon" variant="outline" aria-label="Métrica siguiente" onClick={()=>move(1)}><ChevronRight size={18}/></Button></div>
  <div className="metric-detail-value"><strong className="well-number">{shown(current.last)} <small>{current.def.unit}</small></strong>{current.ref.status&&<em data-tone={tone(current.ref.status)}>{current.ref.status}</em>}</div>
  <div className="metric-compare"><div><small>Evaluación inicial</small><strong>{shown(current.first)}</strong><small>{current.first?day(current.first.measured_on):'Sin registros'}</small></div><div><small>Último registro</small><strong>{shown(current.last)}</strong><small>{current.last?day(current.last.measured_on):'Sin registros'}</small></div><div><small>Cambio</small><strong>{current.diff??'—'}</strong><small>desde el inicio</small></div></div>
  <p>{current.ref.intro}</p>
  {metricLamina(current.id,settings.language)&&<img className="metric-lamina" src={metricLamina(current.id,settings.language)} alt={t(current.def.label)} width={1280} height={905} loading="lazy" decoding="async"/>}
  {current.ref.tables.map((table,i)=><div className="metric-table" key={i}>{table.title&&<h4>{table.title}</h4>}<table><thead><tr>{table.columns.map(c=><th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{table.rows.map((row,r)=><tr key={r} data-active={row.active||undefined}>{row.cells.map((cell,c)=>c===0?<th key={c} scope="row">{cell}</th>:<td key={c} data-hit={row.hits?.includes(c)||undefined}>{cell}</td>)}</tr>)}</tbody></table></div>)}
  {current.ref.list&&<div><h4>Síntomas comunes de la diabetes</h4><ol className="metric-list">{current.ref.list.map(s=><li key={s}>{s}</li>)}</ol></div>}
  {current.ref.note&&<p className="well-note">{current.ref.note}</p>}
  <p className="well-note">{current.ref.source?`Fuente: ${current.ref.source} `:''}Referencia orientativa del manual Break Free; no es un diagnóstico. Coméntala con tu profesional sanitario.</p>
  <div className="well-tabs"><Button variant="outline" onClick={()=>go(null)}><LayoutGrid size={16}/>Volver al resumen</Button><Button variant="outline" onClick={()=>onHistory(current.id)}>Ver evolución y corregir</Button></div>
 </article>}
 </section>;
}
