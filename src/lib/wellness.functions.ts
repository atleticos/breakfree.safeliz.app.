import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { dateSchema, measuresSchema } from './wellness-model';
export const readWellness = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({memberId:z.string().uuid()}).parse(v)).handler(async({context,data})=>{
 if(data.memberId!==context.userId){const {data:ok,error}=await context.supabase.rpc('ces_can_edit_client_metrics',{p_member:data.memberId});if(error||!ok)throw new Error('Sin permiso para este progreso');}
 const {data:rows,error}=await context.supabase.from('body_metric_entries').select('id,metric,value,value2,measured_on').eq('user_id',data.memberId).order('measured_on').order('created_at').limit(3000);if(error)throw new Error('No se pudo cargar el progreso');
 return rows??[];
});
export const saveWellness = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>measuresSchema.parse(v)).handler(async({context,data})=>{
 const {error}=await context.supabase.rpc('ces_save_client_metrics',{p_member:data.memberId,p_date:data.date,p_entries:data.entries});if(error)throw new Error('No se pudo guardar. Revisa la fecha, permisos y conexión.');return {ok:true};
});
export const editWellness = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({id:z.string().uuid(),date:dateSchema,value:z.number().finite().min(0).max(99999),value2:z.number().finite().min(0).max(99999).nullable(),remove:z.boolean()}).parse(v)).handler(async({context,data})=>{
 const q=context.supabase.from('body_metric_entries');const {data:row,error}=await q.select('id,metric').eq('id',data.id).eq('user_id',context.userId).single();if(error||!row)throw new Error('Registro no disponible');
 if(!data.remove&&row.metric==='blood_pressure'&&data.value2===null)throw new Error('Falta la diastólica');
 const result=data.remove?await q.delete().eq('id',data.id).eq('user_id',context.userId):await q.update({value:data.value,value2:data.value2,measured_on:data.date}).eq('id',data.id).eq('user_id',context.userId);if(result.error)throw new Error('No se pudo actualizar');return {ok:true};
});
export const wellnessPrefs = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({targetWeight:z.number().min(20).max(400).nullable().optional(),baselineDone:z.boolean().optional(),workType:z.enum(['activo','intermedio','sedentario']).optional(),healthApp:z.enum(['apple','google','ninguna']).optional()}).parse(v)).handler(async({context,data})=>{
 const {data:p,error}=await context.supabase.from('profiles').select('wellness_preferences').eq('user_id',context.userId).single();if(error)throw new Error('No se pudo cargar el perfil');
 const {error:e}=await context.supabase.from('profiles').update({wellness_preferences:{...p.wellness_preferences as Record<string,unknown>,...data}}).eq('user_id',context.userId);if(e)throw new Error('No se pudo guardar');return {ok:true};
});
