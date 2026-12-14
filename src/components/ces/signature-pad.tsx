import { useRef, type PointerEvent } from 'react';
import { Button } from '@/components/ui/button';
import type { Signature } from '@/lib/evaluation-model';
export function SignaturePad({label,value,onChange,disabled=false}:{label:string;value:Signature;onChange:(s:Signature)=>void;disabled?:boolean}){
 const active=useRef(false);const draft=useRef<Signature>([]);
 function point(e:PointerEvent<SVGSVGElement>){const r=e.currentTarget.getBoundingClientRect();return [Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))];}
 return <div className="signature-field"><strong>{label}</strong><svg viewBox="0 0 600 200" role="img" aria-label={label} className="signature-pad" onPointerDown={e=>{if(disabled)return;active.current=true;e.currentTarget.setPointerCapture(e.pointerId);draft.current=[...value,[point(e)]];onChange(draft.current);}} onPointerMove={e=>{if(!active.current||disabled)return;const stroke=draft.current.at(-1);if(stroke&&stroke.length<2000){draft.current=[...draft.current.slice(0,-1),[...stroke,point(e)]];onChange(draft.current);}}} onPointerUp={()=>{active.current=false;}} onPointerCancel={()=>{active.current=false;}}>{value.map((stroke,i)=><polyline key={i} points={stroke.map(p=>`${(p[0]??0)*600},${(p[1]??0)*200}`).join(' ')} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>)}</svg>{!disabled&&<><small>Dibuja con el dedo o el ratón.</small><Button variant="outline" type="button" onClick={()=>onChange([])}>Limpiar {label.toLowerCase()}</Button></>}</div>;
}
