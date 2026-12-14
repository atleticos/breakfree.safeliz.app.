import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { initialProgress, type Progress } from './model';
import { readQueue,writeQueue,clearQueue } from '@/lib/offline';
import { registerOfflineApp } from '@/lib/pwa';
import { dayPatch, readDay } from './daily-model';
import { Celebration,type CelebrationEvent } from './celebration';
import { activityCelebration } from './celebration-model';
import { AccountSettingsProvider } from './account-settings';
import { ReferralCapture } from './referral-capture';
import { AutoTranslate } from './auto-translate';
import { Onboarding } from './onboarding';
const Context = createContext<{progress:Progress; update:(value:Partial<Progress>)=>void; user:User|null; role:string; name:string; loaded:boolean;syncState:string;activeDay?:string}>({progress:initialProgress,update:()=>{},user:null,role:'cliente',name:'Alex',loaded:false,syncState:''});
export function CESProvider({children}:{children:ReactNode}) {
 const [celebration,setCelebration]=useState<CelebrationEvent|null>(null);const celebrationTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const [progress,setProgress]=useState<Progress>(initialProgress); const [user,setUser]=useState<User|null>(null); const [role,setRole]=useState('cliente'); const [name,setName]=useState('Alex'); const [loaded,setLoaded]=useState(false);const [syncState,setSyncState]=useState('');const current=useRef<Progress>(initialProgress);const uid=useRef<string|null>(null);const revision=useRef(0);const flushing=useRef(false);const generation=useRef(0);const operations=useRef(Promise.resolve());
 async function flush(){const id=uid.current;if(!id||flushing.current||!navigator.onLine)return;flushing.current=true;try{await operations.current;let queue=await readQueue(id);while(queue?.pending&&uid.current===id){setSyncState('Sincronizando…');const {data,error}=await supabase.from('profiles').update({progress:JSON.parse(JSON.stringify(queue.progress)),revision:queue.revision+1}).eq('user_id',id).eq('revision',queue.revision).select('revision').maybeSingle();if(error)throw error;if(!data){setSyncState('Conflicto: conserva tus avances y revisa tu perfil.');break;}revision.current=data.revision;const latest=await readQueue(id);const next={userId:id,progress:current.current,revision:data.revision,pending:JSON.stringify(current.current)!==JSON.stringify(queue.progress)};operations.current=operations.current.then(()=>writeQueue(next));await operations.current;queue=await readQueue(id);if(!queue?.pending)setSyncState('Avances guardados');}}catch{setSyncState('Avances pendientes de sincronizar');}finally{flushing.current=false;}}
 useEffect(()=>{let active=true;void registerOfflineApp();
 async function sync(u:User|null){const token=++generation.current;const previous=uid.current;uid.current=u?.id??null;setLoaded(false);setUser(u);setRole('cliente');setProgress(initialProgress);current.current=initialProgress;setName(u?.user_metadata?.['display_name'] || 'Alex');if(!u){if(previous){await operations.current;await clearQueue(previous);}setSyncState('');if(active)setLoaded(true);return;}const cached=await readQueue(u.id);if(token!==generation.current||!active)return;if(cached){current.current=cached.progress;setProgress(cached.progress);revision.current=cached.revision;setSyncState(cached.pending?'Avances pendientes de sincronizar':'Avances guardados');}
 if(navigator.onLine){const [p,r]=await Promise.all([supabase.from('profiles').select('*').eq('user_id',u.id).maybeSingle(),supabase.from('user_roles').select('role').eq('user_id',u.id).maybeSingle()]);if(token!==generation.current||!active)return;if(!p.error&&!p.data){await supabase.from('profiles').insert({user_id:u.id,display_name:u.user_metadata?.['display_name']||'Atleta',country:/^[A-Z]{2}$/.test(String(u.user_metadata?.['country']??''))?String(u.user_metadata?.['country']):null});}if(p.data){setName(p.data.display_name);if(!cached?.pending){const next={...initialProgress,...p.data.progress as Partial<Progress>};current.current=next;setProgress(next);revision.current=p.data.revision;await writeQueue({userId:u.id,progress:next,revision:p.data.revision,pending:false});}}setRole(r.data?.role||'cliente');}if(active){setLoaded(true);void flush();}}
 const {data}=supabase.auth.onAuthStateChange((event,session)=>{if(['INITIAL_SESSION','SIGNED_IN','SIGNED_OUT','USER_UPDATED'].includes(event))setTimeout(()=>{void sync(session?.user??null);},0);});const reconnect=()=>{void flush();};window.addEventListener('online',reconnect);return()=>{active=false;generation.current++;data.subscription.unsubscribe();window.removeEventListener('online',reconnect);};
 },[]);
 function update(value:Partial<Progress>){const next={...current.current,...value};const event=activityCelebration(current.current,next);if(event){setCelebration(event);if(celebrationTimer.current)clearTimeout(celebrationTimer.current);if(event.milestone||!event.goal)celebrationTimer.current=setTimeout(()=>setCelebration(null),event.milestone?5500:3500);}current.current=next;setProgress(next);const id=uid.current;if(id){setSyncState(navigator.onLine?'Guardando…':'Sin conexión · Avances en cola');operations.current=operations.current.then(()=>writeQueue({userId:id,progress:next,revision:revision.current,pending:true}));void operations.current.then(()=>flush());}}
 return <Context.Provider value={{progress,update,user,role,name,loaded,syncState}}><AccountSettingsProvider user={user} setProfileName={setName}><ReferralCapture userId={user?.id??null}/>{children}<Celebration event={celebration} onClose={()=>setCelebration(null)}/><Onboarding/><AutoTranslate/></AccountSettingsProvider></Context.Provider>;
}
export const useCES=()=>useContext(Context);
export function DailyProgressProvider({day,children}:{day:string;children:ReactNode}) {
 const account=useCES();
 const record=readDay(account.progress,day);
 const progress={...account.progress,...record};
 return <Context.Provider value={{...account,activeDay:day,progress,update:value=>account.update(dayPatch(account.progress,day,value))}}>{children}</Context.Provider>;
}
