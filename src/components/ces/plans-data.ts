import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';

export type PlanSet = { reps: number; rest: number; kg: number };
export type PlanExercise = { name: string; group: string; sets: PlanSet[]; mode: 'reps' | 'time'; note: string;videoUrl?:string; day?:number; side?: 1 | 2 };
export type WorkoutPlan = { id: string; title: string; description: string; days: number; goal: string; level: string; exercises: PlanExercise[]; programWeek?: number | null; replaces?: string | null };

export const plansOptions = () => queryOptions({ queryKey: ['coach', 'plans'], queryFn: async () => {
  const { data, error } = await supabase.from('workout_plans').select('id,title,description,days,goal,level,exercises,program_week,replaces').order('updated_at', { ascending: false });
  if (error) throw new Error('No se pudieron cargar los planes.');
  return data.map(toPlan);
} });
export const assignmentsOptions = () => queryOptions({ queryKey: ['coach', 'assignments'], queryFn: async () => {
  const { data, error } = await supabase.from('workout_plan_assignments').select('plan_id,member_id,assigned_at');
  if (error) throw new Error('No se pudieron cargar las asignaciones.');
  return data;
} });
type Row = { id: string; title: string; description: string; days: number; goal: string; level: string; exercises: Json; program_week: number | null; replaces: string | null };
const toPlan = (p: Row): WorkoutPlan => ({ id: p.id, title: p.title, description: p.description, days: p.days, goal: p.goal, level: p.level, exercises: (p.exercises ?? []) as unknown as PlanExercise[], programWeek: p.program_week, replaces: p.replaces });
/** Staff-edited or staff-created routines that belong to a program week (readable by every member). */
export const allProgramPlansOptions = (userId: string | null) => queryOptions({ queryKey: ['member', 'plans', 'program', userId], enabled: !!userId, staleTime: 60_000, queryFn: async () => {
  const { data, error } = await supabase.from('workout_plans').select('id,title,description,days,goal,level,exercises,program_week,replaces').or('program_week.not.is.null,replaces.like.equipment-%');
  if (error) throw error;
  return data.map(toPlan);
} });
export const programWeekPlansOptions = (week: number) => queryOptions({ queryKey: ['member', 'plans', 'week', week], queryFn: async () => {
  const { data, error } = await supabase.from('workout_plans').select('id,title,description,days,goal,level,exercises,program_week,replaces').eq('program_week', week);
  if (error) throw error;
  return data.map(toPlan);
} });
export async function savePlan(plan: WorkoutPlan, isNew: boolean) {
  if (!Number.isInteger(plan.days) || plan.days < 1 || plan.days > 7 || plan.exercises.some(e => e.day !== undefined && (!Number.isInteger(e.day) || e.day < 1 || e.day > plan.days))) throw new Error('Revisa los días del plan.');
  const row = { title: plan.title.trim() || 'Plan sin título', description: plan.description, days: plan.days, goal: plan.goal, level: plan.level, exercises: plan.exercises as unknown as NonNullable<Json>, updated_at: new Date().toISOString(), program_week: plan.programWeek ?? null, replaces: plan.replaces ?? null };
  const res = isNew ? await supabase.from('workout_plans').insert(row).select('id').single() : await supabase.from('workout_plans').update(row).eq('id', plan.id).select('id').single();
  if (res.error) throw new Error('No se pudo guardar el plan.');
  return res.data.id;
}
export async function deletePlan(id: string) { const { error } = await supabase.from('workout_plans').delete().eq('id', id); if (error) throw new Error('No se pudo eliminar el plan.'); }
export async function assignPlan(planId: string, memberId: string) { const {data:identity,error:authError}=await supabase.auth.getUser(); if(authError||!identity.user)throw new Error('Vuelve a iniciar sesión.'); const { error } = await supabase.from('workout_plan_assignments').insert({ plan_id: planId, member_id: memberId, assigned_by: identity.user.id }); if (error && error.code !== '23505') throw new Error('No se pudo asignar el plan.'); }
export async function unassignPlan(planId: string, memberId: string) { const { error } = await supabase.from('workout_plan_assignments').delete().eq('plan_id', planId).eq('member_id', memberId); if (error) throw new Error('No se pudo quitar la asignación.'); }
export const myPlansOptions = (userId: string | null) => queryOptions({ queryKey: ['member', 'plans', userId], enabled: !!userId, staleTime: 60_000, queryFn: async () => {
  if(!userId)return [] as WorkoutPlan[];
  const { data, error } = await supabase.from('workout_plan_assignments').select('plan_id').eq('member_id', userId);
  if (error) throw error;
  const ids = data.map(a => a.plan_id); if (!ids.length) return [] as WorkoutPlan[];
  const plans = await supabase.from('workout_plans').select('id,title,description,days,goal,level,exercises').in('id', ids);
  if (plans.error) throw plans.error;
  return plans.data.map(p => ({ ...p, exercises: (p.exercises ?? []) as unknown as PlanExercise[] })) as WorkoutPlan[];
} });
