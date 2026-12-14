import gymCover from '@/assets/equipment-gym.jpg';
import bandsCover from '@/assets/equipment-bands.jpg';
import dumbbellsCover from '@/assets/equipment-dumbbells.jpg';
import { movekitCatalog } from './exercise-catalog';
import { allOfficialPlans, mergeProgram } from './program-routines';
import { levels } from './routine-library';
import type { WorkoutPlan, PlanExercise } from './plans-data';

export const equipmentSections = [
  { id: 'gym', label: 'Gimnasio', materials: ['Máquina / polea', 'Barra'] },
  { id: 'bands', label: 'Bandas elásticas', materials: ['Bandas elásticas'] },
  { id: 'dumbbells', label: 'Mancuernas', materials: ['Mancuernas'] },
] as const;
const selections = {
  gym: [
    ['machine-leg-press', 'barbell-romanian-deadlift', 'lat-pulldown', 'machine-chest-press', 'leaning-cable-lateral-raise', 'kneeling-cable-crunch'],
    ['machine-leg-press', 'machine-leg-extension', 'seated-leg-curl', 'barbell-hip-thrust', 'standing-calf-raise-machine', 'kneeling-cable-crunch'],
    ['lat-pulldown', 'machine-chest-press', 'machine-seated-cable-row', 'leaning-cable-lateral-raise', 'cable-rope-pushdown', 'cable-bar-curl'],
  ],
  bands: [
    ['band-squat', 'band-romanian-deadlift', 'band-row', 'band-overhead-press', 'band-curl', 'band-glute-bridge'],
    ['band-squat', 'band-romanian-deadlift', 'band-glute-bridge', 'band-hip-abduction', 'band-leg-curl', 'banded-clamshell'],
    ['band-row', 'band-overhead-press', 'band-lateral-raise', 'band-curl', 'band-tricep-kickbacks', 'band-high-face-pull'],
  ],
  dumbbells: [
    ['dumbbell-goblet-squat', 'kickstand-dumbbell-romanian-deadlift', 'dumbbell-row-unilateral', 'floor-press', 'standing-dumbbell-overhead-press', 'dumbbell-russian-twist'],
    ['dumbbell-goblet-squat', 'kickstand-dumbbell-romanian-deadlift', 'dumbbell-reverse-lunge', 'dumbbell-feet-elevated-glute-bridge', 'dumbbell-single-leg-calf-raise', 'dumbbell-sumo-squat'],
    ['dumbbell-row-unilateral', 'floor-press', 'standing-dumbbell-overhead-press', 'dumbbell-lateral-raise', 'dumbbell-curl', 'dumbbell-seated-overhead-tricep-extension'],
  ],
};
const focuses = ['Full body', 'Tren inferior', 'Tren superior'];
export type EquipmentPlan = WorkoutPlan & { equipment: string };
/** Optional routines never enter mergeProgram or the daily assignment path. */
export function equipmentPlans(): EquipmentPlan[] {
  return equipmentSections.flatMap(section => levels.flatMap((level, li) => selections[section.id].map((slugs, fi) => {
    const exercises: PlanExercise[] = slugs.flatMap(slug => {
      const exercise = movekitCatalog.find(e => e.id === `mk-${slug}` && section.materials.some(m => m === e.material));
      if (!exercise?.videoUrl) return [];
      return [{ name: exercise.name, group: exercise.group, note: exercise.instructions ?? '', videoUrl: exercise.videoUrl, day: 1, mode: 'reps', sets: Array.from({ length: 3 + (li === 3 ? 1 : 0) }, () => ({ reps: 8 + li * 2, rest: 60 - li * 10, kg: 0 })) }];
    });
    return { id: `equipment-${section.id}-${level.id}-${fi}`, title: focuses[fi] ?? 'Full body', description: section.label, days: 1, goal: 'Fuerza', level: level.label, equipment: section.id, exercises };
  })));
}
export function trainingProgramPlans(rows: WorkoutPlan[]) {
  const official = allOfficialPlans();
  return Array.from({ length: 10 }, (_, i) => {
    const week = i + 1;
    return { week, plans: mergeProgram(official.filter(p => p.programWeek === week), rows.filter(p => p.programWeek === week && !p.replaces?.startsWith('equipment-'))) };
  });
}
export const trainingSessionId = (plan: WorkoutPlan, day: number) => `plan-${plan.id}-d${day}`;/** Staff rows with `replaces` = optional routine id override that routine. */
export function mergeEquipment(plans: EquipmentPlan[], rows: WorkoutPlan[]): EquipmentPlan[] {
  const over = new Map(rows.filter(r => r.replaces?.startsWith('equipment-')).map(r => [r.replaces!, r]));
  return plans.map(p => { const r = over.get(p.id); return r ? { ...r, equipment: p.equipment } : p; });
}
export const equipmentCovers: Record<string, string> = { gym: gymCover, bands: bandsCover, dumbbells: dumbbellsCover };
