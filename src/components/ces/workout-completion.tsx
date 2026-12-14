import { useState } from 'react';
import { Download, Instagram, MessageCircle, Send } from 'lucide-react';
import { useServerFn } from '@tanstack/react-start';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { publishCommunity } from '@/lib/community.functions';
import { useAccountSettings } from './account-settings';
import { useCES } from './provider';
import { MemberCoachChat } from './community';
import { CompletionImage,completionPrefix } from './workout-completion-image';
import { StoryShare } from './story-share';
export function WorkoutCompletion({title,sets,logId,kcal=0}:{title:string;sets:number;logId:string;kcal?:number}) {
 const {t}=useAccountSettings();const {progress,update,name,activeDay}=useCES();const [chat,setChat]=useState(false);const [sharing,setSharing]=useState(false);const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [url,setUrl]=useState('');const [story,setStory]=useState(false);
 const publish=useServerFn(publishCommunity);const client=useQueryClient();const log=progress.workoutLogs?.[logId];const effort=log?.effort??0;
 const card={title,name,sets,effort,day:activeDay??''};
 async function share(){if(busy||log?.shared)return;setBusy(true);setError('');try{await publish({data:{body:completionPrefix+JSON.stringify(card),country:null}});update({workoutLogs:{...progress.workoutLogs,[logId]:{...log,sets:log?.sets??{},shared:true}}});await client.invalidateQueries({queryKey:['community']});setSharing(false);}catch(e){setError(e instanceof Error?e.message:'No se pudo publicar.');}finally{setBusy(false);}}
 return <section className="workout-finish"><h3>{t('¡Lo hiciste! 🎉')}</h3><p>{t('¿Cuánto te costó el entrenamiento?')}</p><div className="workout-effort">{['😌','🙂','😅','🥵','😮‍💨'].map((emoji,i)=><Button variant={effort===i+1?'default':'outline'} size="icon" key={emoji} aria-label={`${t('Esfuerzo')} ${i+1}/5`} aria-pressed={effort===i+1} onClick={()=>update({workoutLogs:{...progress.workoutLogs,[logId]:{...log,sets:log?.sets??{},effort:i+1}}})}>{emoji}</Button>)}</div>
 <div className="workout-finish-actions"><Button variant="outline" onClick={()=>setChat(true)}><MessageCircle/>{t('Mi consultor de Estilo de Vida')}</Button><Button disabled={log?.shared} onClick={()=>setSharing(true)}><Send/>{t(log?.shared?'Compartido en comunidad':'Compartir en comunidad')}</Button><Button variant="outline" onClick={()=>setStory(true)}><Instagram/>{t('Historia de Instagram')}</Button></div>
  <Dialog open={story} onOpenChange={setStory}><DialogContent className="story-dialog"><DialogTitle>{t('Historia de Instagram')}</DialogTitle><DialogDescription>{t('Elige un fondo y comparte tu logro.')}</DialogDescription>{story&&<StoryShare title={title} stats={[{label:'Series',value:String(sets)},{label:'kcal estimadas',value:`≈${kcal}`},{label:'Fecha',value:new Date().toLocaleDateString()},{label:'Esfuerzo',value:effort?`${effort}/5`:'—'}]}/>}</DialogContent></Dialog>
 <Dialog open={chat} onOpenChange={setChat}><DialogContent className="workout-chat-dialog"><DialogTitle>{t('Mi consultor de Estilo de Vida')}</DialogTitle><DialogDescription>{t('Conversación privada')}</DialogDescription>{chat&&<MemberCoachChat/>}</DialogContent></Dialog>
 <Dialog open={sharing} onOpenChange={setSharing}><DialogContent><DialogTitle>{t('Compartir en comunidad')}</DialogTitle><DialogDescription>{t('Comunidad internacional')}</DialogDescription><CompletionImage card={card} onImage={setUrl}/>{error&&<p role="alert">{t(error)}</p>}<div className="workout-finish-actions"><Button variant="outline" disabled={!url} onClick={()=>{const a=document.createElement('a');a.href=url;a.download='break-free-entrenamiento.png';a.click();}}><Download/>{t('Descargar imagen')}</Button><Button disabled={busy} onClick={()=>void share()}><Send/>{t(busy?'Guardando…':'Publicar')}</Button></div></DialogContent></Dialog>
 </section>;
}
