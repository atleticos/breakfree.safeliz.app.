import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
const metabolism=z.object({bmr:z.number().min(500).max(4000),activity:z.enum(['1.2','1.375','1.55','1.725']),sex:z.enum(['femenino','masculino']).optional(),bmi:z.number().positive().max(150).optional(),source:z.enum(['estimated','provided']),recordedAt:z.string().datetime()});
const input=z.discriminatedUnion('kind',[
 z.object({kind:z.literal('metabolism'),value:metabolism}),
 z.object({kind:z.literal('consent'),eligible:z.boolean()}),
 z.object({kind:z.literal('history'),injuries:z.string().trim().max(2000),conditions:z.string().trim().max(2000)})
]);
export const saveNutritionProfile=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((data:unknown)=>input.parse(data)).handler(async({data,context})=>{
 const {data:profile,error}=await context.supabase.from('profiles').select('basics').eq('user_id',context.userId).single();if(error)throw new Error('Could not read profile');
 const basics=(profile.basics??{}) as Record<string,unknown>;const now=new Date().toISOString();let next;
 if(data.kind==='metabolism')next={...basics,metabolicProfile:{...data.value,recordedAt:now}};
 else {const history=(basics['medicalHistory']??{}) as Record<string,unknown>;const consent={eligible:data.kind==='consent'?data.eligible:false,recordedAt:now,version:1};const previous=Array.isArray(history['nutritionConsentHistory'])?history['nutritionConsentHistory']:[];next={...basics,medicalHistory:data.kind==='consent'?{...history,nutritionConsent:consent,nutritionConsentHistory:[...previous.slice(-99),consent]}:{...history,injuries:data.injuries,conditions:data.conditions}};}
 const {error:writeError}=await context.supabase.from('profiles').update({basics:JSON.parse(JSON.stringify(next))}).eq('user_id',context.userId);if(writeError)throw new Error('Could not save profile');return next;
});
