import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
export const readStock=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {data:pos}=await context.supabase.rpc('ces_my_position');if(!['gerente','administrador','asistente'].includes(String(pos)))throw new Error('Sin permiso para gestionar stock');
 const [i,m]=await Promise.all([context.supabase.from('stock_items').select('*').order('title').limit(1000),context.supabase.from('stock_movements').select('*').order('created_at',{ascending:false}).limit(500)]);if(i.error||m.error)throw new Error('No se pudo cargar el stock');return {items:i.data??[],movements:m.data??[]};
});
export const createStockItem=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({title:z.string().trim().min(2).max(200),sku:z.string().trim().min(1).max(80),country:z.string().regex(/^[A-Z]{2}$/),location:z.string().max(200),lowThreshold:z.number().int().min(0).max(100000)}).parse(v)).handler(async({context,data})=>{
 const {error}=await context.supabase.from('stock_items').insert({title:data.title,sku:data.sku,country:data.country,location:data.location,low_threshold:data.lowThreshold,created_by:context.userId});if(error)throw new Error('No se pudo crear el artículo en este país');return {ok:true};
});
export const moveStock=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({itemId:z.string().uuid(),quantity:z.number().int().min(-100000).max(100000).refine(n=>n!==0),reason:z.string().trim().min(1).max(1000),memberId:z.string().uuid().nullable()}).parse(v)).handler(async({context,data})=>{
 const {error}=await context.supabase.rpc('ces_move_stock',{p_item:data.itemId,p_quantity:data.quantity,p_reason:data.reason,...(data.memberId?{p_member:data.memberId}:{})});if(error)throw new Error('Stock insuficiente o sin permiso para este movimiento');return {ok:true};
});
export const readCertifications=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const [c,e]=await Promise.all([context.supabase.from('consultant_certifications').select('*').order('updated_at',{ascending:false}).limit(1000),context.supabase.from('certification_events').select('*').order('created_at',{ascending:false}).limit(1000)]);if(c.error||e.error)throw new Error('No se pudo cargar la certificación');return {candidates:c.data??[],events:e.data??[]};
});
export const enrollCandidate=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({userId:z.string().uuid(),country:z.string().regex(/^[A-Z]{2}$/)}).parse(v)).handler(async({context,data})=>{
 const {error}=await context.supabase.from('consultant_certifications').insert({user_id:data.userId,country:data.country});if(error)throw new Error('Solo gerencia puede inscribir un participante que no sea ya staff');return {ok:true};
});
export const certifyStep=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({userId:z.string().uuid(),step:z.number().int().min(1).max(9),notes:z.string().trim().min(3).max(4000)}).parse(v)).handler(async({context,data})=>{
 const {error}=await context.supabase.rpc('ces_certify_step',{p_user:data.userId,p_step:data.step,p_notes:data.notes});if(error)throw new Error('No se pudo validar: solo gerencia puede avanzar una etapa, en orden');return {ok:true};
});
export const readCoordination=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{const {data,error}=await context.supabase.from('coordination_plans').select('content').eq('id',true).maybeSingle();if(error)throw new Error('No se pudo cargar el plan');return data?.content??'';});
export const saveCoordination=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>z.object({content:z.string().max(30000)}).parse(v)).handler(async({context,data})=>{const {error}=await context.supabase.from('coordination_plans').upsert({id:true,content:data.content,updated_by:context.userId,updated_at:new Date().toISOString()});if(error)throw new Error('Solo gerencia puede guardar el plan');return {ok:true};});
