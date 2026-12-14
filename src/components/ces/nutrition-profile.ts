import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { saveNutritionProfile } from '@/lib/nutrition-profile.functions';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { useCES } from './provider';
export const nutritionConsentSchema=z.object({eligible:z.boolean(),recordedAt:z.string().datetime(),version:z.literal(1)});
export const savedMetabolismSchema=z.object({bmr:z.number().min(500).max(4000),activity:z.enum(['1.2','1.375','1.55','1.725']),sex:z.enum(['femenino','masculino']).optional(),bmi:z.number().positive().optional(),source:z.enum(['estimated','provided']),recordedAt:z.string().datetime()});
export function useNutritionProfile(){
 const saveFn=useServerFn(saveNutritionProfile);const {user}=useCES();const [basics,setBasics]=useState<Record<string,unknown>>({});const [ready,setReady]=useState(false);const [error,setError]=useState('');const [busy,setBusy]=useState(false);
 useEffect(()=>{let live=true;setReady(false);setBasics({});if(!user){setReady(true);return;}void supabase.from('profiles').select('basics').eq('user_id',user.id).single().then(({data,error})=>{if(!live)return;if(error)setError('No se pudo guardar. Revisa tu conexión.');else setBasics((data.basics??{}) as Record<string,unknown>);setReady(true);});return()=>{live=false;};},[user?.id]);
 const history=(basics['medicalHistory']??{}) as Record<string,unknown>;
 const consentResult=nutritionConsentSchema.safeParse(history['nutritionConsent']);const consent=consentResult.success?consentResult.data:null;
 const metabolicResult=savedMetabolismSchema.safeParse(basics['metabolicProfile']);const legacy=Number(basics['bmr']??basics['basalMetabolicRate']??basics['tmb']);
 const metabolic=metabolicResult.success?metabolicResult.data:Number.isFinite(legacy)&&legacy>=500&&legacy<=4000?{bmr:legacy,activity:'1.2' as const,source:'provided' as const,recordedAt:new Date().toISOString()}:null;
 async function save(patch:Record<string,unknown>,medical=false){if(!user){setError('Inicia sesión para guardar tu declaración en tu perfil.');throw new Error('Authentication required');}if(busy)return;setBusy(true);setError('');try{let result;if(!medical){const parsed=savedMetabolismSchema.parse(patch['metabolicProfile']);result=await saveFn({data:{kind:'metabolism',value:parsed}});}else if(patch['nutritionConsent']){const parsed=nutritionConsentSchema.parse(patch['nutritionConsent']);result=await saveFn({data:{kind:'consent',eligible:parsed.eligible}});}else{result=await saveFn({data:{kind:'history',injuries:z.string().max(2000).parse(patch['injuries']),conditions:z.string().max(2000).parse(patch['conditions'])}});}setBasics(result as Record<string,unknown>);}catch(e){const {data}=await supabase.auth.getSession();setError(data.session?'No se pudo guardar. Revisa tu conexión.':'Inicia sesión para guardar tu declaración en tu perfil.');throw e;}finally{setBusy(false);}}

 return {basics,history,consent,metabolic,ready,error,busy,save};
}
