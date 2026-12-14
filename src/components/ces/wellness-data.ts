import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { latest,waterGoal } from '@/lib/wellness-model';
import { useCES } from './provider';
export function useWellnessEntries(memberId:string|undefined){return useQuery({queryKey:['body-metrics',memberId],enabled:!!memberId,queryFn:async()=>{const {data,error}=await supabase.from('body_metric_entries').select('id,metric,value,value2,measured_on').eq('user_id',memberId!).order('measured_on').order('created_at').limit(3000);if(error)throw new Error('No se pudo cargar el progreso');return data??[];},staleTime:10000});}
export function useWaterTarget(){const {user,progress}=useCES();const q=useWellnessEntries(user?.id);const weight=latest(q.data??[],'weight')?.value??progress.weight;return waterGoal(weight);}
