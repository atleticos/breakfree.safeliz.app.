import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { EvaluationDTO } from './evaluation-model';
import { CONSENT_TEXT } from './evaluation-consent';
const id=z.string().uuid();
const signature=z.array(z.array(z.array(z.number().finite().min(0).max(1)).length(2)).min(2).max(2000)).min(1).max(100);
const fields=z.record(z.string().max(100),z.string().max(4000)).refine(v=>Object.keys(v).length<=160);
export const readDossier=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({memberId:id}).parse(v)).handler(async({context,data})=>{
 const {data:ok,error}=await context.supabase.rpc('ces_can_read_evaluation',{p_member:data.memberId});if(error||!ok)throw new Error('Sin acceso a este expediente');
 const [e,c,m]=await Promise.all([context.supabase.from('client_evaluations').select('*').eq('member_id',data.memberId).order('created_at',{ascending:false}).limit(100),context.supabase.from('evaluation_consents').select('*').eq('member_id',data.memberId).order('signed_at',{ascending:false}).limit(100),context.supabase.from('member_consents').select('*').eq('member_id',data.memberId).limit(1)]);
 if(e.error||c.error||m.error)throw new Error('No se pudo cargar el expediente');return {evaluations:e.data??[],consents:c.data??[],memberConsents:m.data??[]};
});
export const createEvaluation=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({memberId:id}).parse(v)).handler(async({context,data}):Promise<EvaluationDTO>=>{
 const {data:e,error}=await context.supabase.from('client_evaluations').insert({member_id:data.memberId,owner_id:context.userId}).select('*').single();if(error||!e)throw new Error('No tienes permiso para comenzar esta evaluación');return {...e,data:e.data as Record<string,string>};
});
export const saveEvaluation=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({id,revision:z.number().int().min(0),step:z.number().int().min(0).max(8),fields,startsAt:z.string().datetime().nullable(),place:z.string().max(400),complete:z.boolean()}).parse(v)).handler(async({context,data}):Promise<EvaluationDTO>=>{
 const {data:row,error:r}=await context.supabase.from('client_evaluations').select('member_id').eq('id',data.id).single();if(r||!row)throw new Error('Evaluación no disponible');
 if(data.step>0||data.complete){const {data:c}=await context.supabase.from('evaluation_consents').select('id').eq('evaluation_id',data.id).maybeSingle();if(!c)throw new Error('Primero guarda las dos firmas del consentimiento');}
 const {data:e,error}=await context.supabase.from('client_evaluations').update({data:data.fields,step:data.step,starts_at:data.startsAt,place:data.place,status:data.complete?'completed':'draft',revision:data.revision+1}).eq('id',data.id).eq('revision',data.revision).select('*').maybeSingle();if(error)throw new Error('No se pudo guardar la evaluación');if(!e)throw new Error('Otra persona modificó la evaluación. Cierra y vuelve a abrir antes de guardar.');return {...e,data:e.data as Record<string,string>};
});
export const signConsent=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({evaluationId:id,signerName:z.string().trim().min(3).max(200),identityNumber:z.string().trim().min(3).max(80),consultantName:z.string().trim().min(3).max(200),consultantPhone:z.string().trim().min(6).max(40),clientSignature:signature,consultantSignature:signature}).parse(v)).handler(async({context,data})=>{
 const {data:e,error}=await context.supabase.from('client_evaluations').select('member_id').eq('id',data.evaluationId).single();if(error||!e)throw new Error('Evaluación no disponible');
 const {error:s}=await context.supabase.from('evaluation_consents').insert({evaluation_id:data.evaluationId,member_id:e.member_id,signer_name:data.signerName,identity_number:data.identityNumber,consultant_name:data.consultantName,consultant_phone:data.consultantPhone,document_text:CONSENT_TEXT,client_signature:data.clientSignature,consultant_signature:data.consultantSignature,signed_by:context.userId});if(s)throw new Error('No se pudo guardar la autorización. Revisa si ya fue firmada.');return {ok:true};
});
export const evaluationAgenda=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {data,error}=await context.supabase.from('client_evaluations').select('id,member_id,status,starts_at,place,data').not('starts_at','is',null).order('starts_at').limit(500);if(error)throw new Error('No se pudo cargar la agenda');return data??[];
});
