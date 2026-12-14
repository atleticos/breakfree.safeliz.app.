import { playSwipeSound, prepareCelebrationSound } from './celebration-sound';
import { useAccountSettings } from './account-settings';
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { ArrowRight, ArrowLeftRight, Check, LockKeyhole, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import w1 from '@/assets/week-reader-wide-1.webp';
import w2 from '@/assets/week-reader-wide-2.webp';
import w3 from '@/assets/week-reader-wide-3.webp';
import w4 from '@/assets/week-reader-wide-4.webp';
import w5 from '@/assets/week-reader-wide-5.webp';
import w6 from '@/assets/week-reader-wide-6.webp';
import w7 from '@/assets/week-reader-wide-7.webp';
import w8 from '@/assets/week-reader-wide-8.webp';
import w9 from '@/assets/week-reader-final-9.webp';
import w10 from '@/assets/week-reader-wide-10.webp';
import { useWeekAccess } from './week-access';
import { weekAvailable } from './week-model';
import { useCES } from './provider';

export const weekCovers = [w1,w2,w3,w4,w5,w6,w7,w8,w9,w10];
const captions = [
 ['Encuentra tu ritmo.', 'Find your rhythm.'], ['Cuida lo que te nutre.', 'Nourish yourself.'],
 ['Elige con calma.', 'Choose with care.'], ['Pequeñas elecciones suman.', 'Small choices add up.'],
 ['Hazlo un hábito.', 'Make it a habit.'], ['Constancia, no perfección.', 'Consistency, not perfection.'],
 ['Muévete a tu manera.', 'Move your way.'], ['Descansar también suma.', 'Rest matters too.'],
 ['Respira y recarga.', 'Breathe and recharge.'], ['Lleva contigo lo aprendido.', 'Keep what works.']
];

export function WeekMagazines({onOpen}:{onOpen:(week:number)=>void}) {
 const {settings,t}=useAccountSettings();
 const {access,error}=useWeekAccess(); const {user}=useCES();
 const [selected,setSelected]=useState(0);
 const touch=useRef<{x:number;y:number;t:number;lastY:number;lastT:number;v:number;page:boolean}|null>(null); const swiped=useRef(false); const [drag,setDrag]=useState(0);
 const totalXp=7*180;
 const move=(direction:number)=>{playSwipeSound();setSelected(current=>(current+direction+weekCovers.length)%weekCovers.length);};
 // Horizontal swipe moves the card; vertical gestures keep scrolling the page natively.
 function onPointerMove(event:PointerEvent<HTMLDivElement>){const s=touch.current;if(!s)return;const dx=event.clientX-s.x;const dy=event.clientY-s.y;if(Math.abs(dx)<=Math.abs(dy))return;if(Math.abs(dx)>8)swiped.current=true;setDrag(dx);}
 function onPointerEnd(event:PointerEvent<HTMLDivElement>){const s=touch.current;if(s){const dx=event.clientX-s.x;const dy=event.clientY-s.y;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))move(dx<0?1:-1);}touch.current=null;setDrag(0);}
 return <section className="week-library" aria-label={t('Revistas de las diez semanas')}>
  {error&&<p role="status">{t(error)}</p>}
   <div className={`week-stack ${touch.current?'week-dragging':''}`} style={{'--week-drag':`${drag}px`} as CSSProperties} aria-label={t('Carrusel de semanas')} aria-roledescription="carrusel" tabIndex={0} onKeyDown={event=>{if(['ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(event.key)){event.preventDefault();move(event.key==='ArrowUp'||event.key==='ArrowRight'?1:-1);}}} onPointerDown={event=>{if(event.button!==0)return;swiped.current=false;const now=performance.now();event.currentTarget.setPointerCapture?.(event.pointerId);touch.current={x:event.clientX,y:event.clientY,t:now,lastY:event.clientY,lastT:now,v:0,page:false};}} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={()=>{touch.current=null;setDrag(0);}}>
    {weekCovers.map((cover,index)=>{const distance=(index-selected+weekCovers.length)%weekCovers.length;const available=weekAvailable(access,index+1);const done=access.find(item=>item.week===index+1)?.completed_at;const position=distance===weekCovers.length-1?'past':distance===0?'current':distance===1?'next':distance===2?'back':'hidden';return <article className={`reader-week reader-${position} reader-tone-${index%5}`} key={index} aria-hidden={distance>2} onClick={()=>{if(swiped.current){swiped.current=false;return;}if(distance===0)setSelected(current=>current>=9?0:current+1);else if(distance>0)setSelected(index);}}><img draggable={false} src={cover} alt={t(`Persona leyendo la revista BREAK FREE de la semana ${index+1}`)} loading={index>1?'lazy':'eager'}/><div className="reader-week-heading"><h3>{t('Semana')} {index+1}</h3><span className="reader-xp" title={t('XP potenciales acumulados hasta esta semana')}><Zap size={14}/> {t('Hasta')} {(totalXp*(index+1)).toLocaleString(settings.language)} XP</span><p>{captions[index]?.[settings.language==='es'?0:1]}</p></div>{available&&distance===0?<Button type="button" className="reader-week-state reader-week-go" onPointerDown={event=>event.stopPropagation()} onClick={event=>{event.stopPropagation();onOpen(index+1);}}>{done?<Check size={15}/>:<ArrowRight size={15}/>} {t('Ir a las actividades de la semana')}</Button>:<span className="reader-week-state">{done?<Check size={15}/>:available?<ArrowRight size={15}/>:<LockKeyhole size={15}/>} {done?t('Completada'):available?t('Disponible'):t('Bloqueada')}</span>}</article>})}
   </div>
   <div className="week-swipe-hint"><ArrowLeftRight size={16} aria-hidden="true"/><span>{t('Desliza para ver más')}</span></div><div className="week-position" aria-live="polite"><strong>{t('Semana')} {selected+1} {t('de 10')}</strong></div>
  {!user&&<p className="subtle-label">{t('Inicia sesión para guardar tus avances y desbloquear tu programa.')}</p>}
 </section>;
}
export function WeekCollectionHeading(){const {t}=useAccountSettings();const {access}=useWeekAccess();const complete=access.filter(item=>item.completed_at).length;return <div className="week-library-heading"><div><span className="eyebrow">{t('TU COLECCIÓN BREAK FREE')}</span><h2>{t('10 semanas para ti')}</h2></div><span>{complete} {t('/ 10 completadas')}</span></div>;}
