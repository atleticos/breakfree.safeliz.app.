import { useEffect,useState } from 'react';
import { useAccountSettings } from './account-settings';
import training from '@/assets/training.webp';
export type CompletionCard = { title: string; name: string; sets: number; effort: number; day: string };
export const completionPrefix = '[BREAK_FREE_WORKOUT]';
export function parseCompletion(body: string): CompletionCard | null {
 if (!body.startsWith(completionPrefix)) return null;
 try { const c=JSON.parse(body.slice(completionPrefix.length));
  if(typeof c.title!=='string'||typeof c.name!=='string'||typeof c.day!=='string'||!Number.isInteger(c.sets)||c.sets<1||c.sets>100||!Number.isInteger(c.effort)||c.effort<0||c.effort>5)return null;
  return {title:c.title.slice(0,100),name:c.name.slice(0,100),day:c.day.slice(0,30),sets:c.sets,effort:c.effort};
 }catch{return null;}
}
export function CompletionImage({card,onImage}:{card:CompletionCard;onImage?:(url:string)=>void}) {
 const {t,settings}=useAccountSettings(); const [url,setUrl]=useState('');
 useEffect(()=>{let active=true;const image=new Image();image.onload=()=>{
  const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=700;const ctx=canvas.getContext('2d');if(!ctx)return;
  const styles=getComputedStyle(document.documentElement);const ink=styles.getPropertyValue('--hero-text').trim();const shade=styles.getPropertyValue('--banner-shade-dark').trim();
  const ratio=Math.max(1000/image.width,700/image.height);ctx.drawImage(image,(1000-image.width*ratio)/2,(700-image.height*ratio)/2,image.width*ratio,image.height*ratio);
  ctx.fillStyle=shade;ctx.globalAlpha=.8;ctx.fillRect(0,0,1000,700);ctx.globalAlpha=1;ctx.fillStyle=ink;
  ctx.font='700 24px Manrope, sans-serif';ctx.fillText('BREAK FREE',64,80);ctx.font='800 50px Manrope, sans-serif';ctx.fillText(t('Entrenamiento completado'),64,220,872);
  ctx.font='700 38px Manrope, sans-serif';ctx.fillText(card.title,64,310,872);ctx.font='500 28px sans-serif';ctx.fillText(card.name,64,372,872);
  ctx.fillText(`${card.sets} ${t('series')} · ${card.day}`,64,470,872);ctx.fillText(t('Una serie a la vez.'),64,565,872);
  if(active){const next=canvas.toDataURL('image/png');setUrl(next);onImage?.(next);}
 };image.src=training;return()=>{active=false;};},[card.title,card.name,card.day,card.sets,card.effort,settings.language,onImage]);
 return url?<img loading="lazy" decoding="async" className="workout-completion-image" src={url} alt={`${t('Entrenamiento completado')}: ${card.title} · ${card.name}`}/>:<div role="status">{t('Cargando…')}</div>;
}
