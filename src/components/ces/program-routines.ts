import catalog from './movekit-catalog.json';
import { MOVEKIT_BASE } from './exercise-catalog';
import type { PlanExercise, WorkoutPlan } from './plans-data';

/**
 * Official Break Free program: 10 weeks × 7 days × 4 levels × 4 materials, every exercise backed by a stock MoveKit video.
 * Coach rules (see mem routine-standards): fixed weekly split, articular warm-up first, ≤3 sets (2 ideal),
 * finish with 30 s stretches per side, one-sided moves listed for both sides, materials never mixed (only with bodyweight).
 */
const bySlug = new Map((catalog as string[][]).map(x => [x[0]!, x]));
const groups: Record<string, string> = { legs: 'Piernas', glutes: 'Glúteos', back: 'Espalda', chest: 'Pecho', shoulders: 'Hombros', arms: 'Brazos', core: 'Abdomen', cardio: 'Cardio' };
/** Held positions, prescribed in seconds. */
const timed = new Set(['front-plank', 'wall-sit', 'elbow-side-plank', 'hand-plank', 'rkc-plank', 'dumbbell-side-plank']);
/** Exercises worked one side at a time: always listed twice, once per side. */
const sided = new Set(['leg-swings-front-to-back', 'open-book-rotations', 'open-book-rotation', 'quadruped-thoracic-rotation', 'half-kneeling-hip-flexor-rock', 'spiderman-stretch', 'worlds-greatest-stretch', 'standing-wall-shoulder-opening-stretch', 'seated-wrist-flexor-stretch', 'seated-lateral-neck-flexion-hold', 'single-leg-balance-reach', 'banded-ankle-dorsiflexion-mobilization',
  'single-leg-glute-bridge', 'bulgarian-split-squat', 'single-leg-hip-thrust', 'single-legged-romanian-deadlifts', 'assisted-pistol-squat', 'single-leg-back-extension', 'elbow-side-plank',
  'dumbbell-single-leg-calf-raise', 'kickstand-dumbbell-romanian-deadlift', 'dumbbell-bulgarian-split-squat', 'single-leg-dumbbell-romanian-deadlift', 'dumbbell-single-leg-hip-thrust', 'dumbbell-row-unilateral', 'dumbbell-side-bend', 'dumbbell-side-plank', 'dumbbell-windmill', 'single-arm-dumbbell-overhead-press',
  'banded-clamshell', 'band-wood-chopper', 'band-single-arm-lateral-raise']);

export type ProgramMaterial = 'none' | 'miniband' | 'bands' | 'weights';
export const programMaterials: { id: ProgramMaterial; label: string }[] = [{ id: 'none', label: 'Sin material' }, { id: 'miniband', label: 'Elástico corto' }, { id: 'bands', label: 'Elástico largo' }, { id: 'weights', label: 'Pesas' }];
export type DayFocus = 'legs' | 'upper' | 'stretch' | 'walk';
/** Weekly split: legs & lower back, upper body & abs, stretching — twice — then a 30-minute walk. */
const split: DayFocus[] = ['legs', 'upper', 'stretch', 'legs', 'upper', 'stretch', 'walk'];
export const dayFocusOf = (day: number): DayFocus => split[(day - 1) % 7] ?? 'legs';
export const dayFocusLabel: Record<DayFocus, string> = { legs: 'Piernas y espinales', upper: 'Tren superior y abdominales', stretch: 'Elongaciones y stretching', walk: 'Caminata de 30 minutos' };
export const WALK_NAME = 'Caminata de 30 minutos';

type Tiers = [string[], string[], string[], string[]];
const warmups: Record<'legs' | 'upper' | 'stretch', string[]> = {
  legs: ['hip-circles', 'cat-camel', 'leg-swings-front-to-back', 'walking-knee-hugs', 'bodyweight-squat-to-stand', 'seated-ankle-circles'],
  upper: ['arm-circles-front-back', 'seated-shoulder-rolls-scapular-retraction', 'cat-camel', 'open-book-rotations', 'seated-pelvic-tilt-anterior-posterior'],
  stretch: ['cat-camel', 'hip-circles', 'arm-circles-front-back', 'seated-shoulder-rolls-scapular-retraction'],
};
const cooldowns: Record<'legs' | 'upper', string[]> = {
  legs: ['half-kneeling-hip-flexor-rock', 'adductor-groin-stretch', 'spiderman-stretch', 'frog-rock-backs', 'romanian-deadlift-hamstring-sweeps'],
  upper: ['standing-wall-shoulder-opening-stretch', 'seated-thoracic-extension-chest-opener', 'abdominals-stretch-variation-one', 'seated-wrist-flexor-stretch', 'seated-lateral-neck-flexion-hold'],
};
const stretchFlow = ['worlds-greatest-stretch', '90-90-hip-switches', 'half-kneeling-hip-flexor-rock', 'adductor-groin-stretch', 'open-book-rotation', 'frog-rock-backs', 'standing-wall-shoulder-opening-stretch', 'spiderman-stretch', 'seated-thoracic-extension-chest-opener', 'abdominals-stretch-variation-two', 'romanian-deadlift-hamstring-sweeps', 'quadruped-thoracic-rotation', 'bodyweight-spinal-jefferson-curl', 'abdominals-stretch-variation-three', 'seated-lateral-neck-flexion-hold', 'single-leg-balance-reach'];
/** Stretch-day extras that use the chosen material; never another material. */
const stretchExtras: Record<ProgramMaterial, string[]> = { none: [], miniband: [], bands: ['band-shoulder-dislocates', 'banded-ankle-dorsiflexion-mobilization'], weights: ['dumbbell-halo'] };
const bodyweight: Record<'legs' | 'upper', Tiers> = {
  legs: [['bodyweight-squat', 'glute-bridge', 'bird-dog', 'supermans', 'hip-hinge-drill', 'bodyweight-box-squat', 'wall-sit'],
    ['forward-lunge', 'pause-squat', 'good-mornings', 'back-extension', 'single-leg-glute-bridge', 'frog-pump', 'bodyweight-reverse-lunge'],
    ['bodyweight-alternating-reverse-lunges', 'bodyweight-alternating-lateral-lunge', 'bulgarian-split-squat', 'single-leg-hip-thrust', 'single-legged-romanian-deadlifts', 'reverse-hyperextension'],
    ['assisted-pistol-squat', 'nordic-hamstring-curl', 'single-leg-back-extension', 'jump-squats', 'walking-lunge-with-twist']],
  upper: [['incline-push-up', 'bodyweight-knee-push-ups', 'towel-doorframe-row', 'dead-bug', 'crunches', 'front-plank'],
    ['push-up', 'wide-push-up', 'bench-dips', 'bicycle-crunches', 'bodyweight-russian-twist', 'hand-plank', 'elbow-side-plank'],
    ['diamond-push-ups', 'decline-push-up', 'prone-y-t-raises', 'reverse-crunch', 'sit-up', 'inverted-row'],
    ['pike-push-up', 'archer-push-up', 'v-up', 'rkc-plank']],
};
const equipment: Record<Exclude<ProgramMaterial, 'none'>, Record<'legs' | 'upper', Tiers>> = {
  miniband: { legs: [['band-glute-bridge', 'band-hip-abduction', 'band-squat'], ['banded-clamshell'], ['banded-eccentric-tibialis-raise'], []], upper: [[], [], [], []] },
  bands: {
    legs: [['band-good-morning', 'band-pull-through'], ['band-romanian-deadlift', 'band-leg-curl'], [], []],
    upper: [['band-row', 'band-curl', 'band-seated-pulldown', 'band-straight-arm-pulldown'], ['band-overhead-press', 'band-lateral-raise', 'band-tricep-kickbacks', 'band-high-face-pull'], ['band-pullover', 'band-kneeling-pulldown', 'band-wood-chopper', 'band-shrug'], ['band-single-arm-lateral-raise', 'band-assisted-pull-up']],
  },
  weights: {
    legs: [['dumbbell-goblet-squat', 'dumbbell-sumo-squat', 'dumbbell-deadlift', 'dumbbell-feet-elevated-glute-bridge', 'dumbbell-superman'], ['dumbbell-goblet-reverse-lunge', 'dumbbell-heels-elevated-hip-thrust', 'dumbbell-lateral-lunge', 'dumbbell-single-leg-calf-raise', 'dumbbell-step-up-low'], ['dumbbell-squat', 'kickstand-dumbbell-romanian-deadlift', 'dumbbell-bulgarian-split-squat', 'dumbbell-stiff-leg-deadlift', 'dumbbell-back-extension'], ['single-leg-dumbbell-romanian-deadlift', 'dumbbell-single-leg-hip-thrust', 'dumbbell-walking-lunges', 'dumbbell-front-squat-tempo']],
    upper: [['dumbbell-row-bilateral', 'standing-dumbbell-overhead-press', 'dumbbell-curl', 'dumbbell-chest-fly', 'dumbbell-side-bend'], ['dumbbell-row-unilateral', 'dumbbell-lateral-raise', 'dumbbell-hammer-curl', 'dumbbell-tricep-kickback', 'dumbbell-rear-delt-fly'], ['dumbbell-pullover', 'dumbbell-push-press', 'dumbbell-skullcrusher', 'dumbbell-russian-twist', 'dumbbell-seated-overhead-tricep-extension'], ['dumbbell-side-plank', 'dumbbell-situp', 'dumbbell-windmill', 'single-arm-dumbbell-overhead-press']],
  },
};
/** Stock material names allowed in each program material (bodyweight is always allowed). */
export const materialStock: Record<ProgramMaterial, string[]> = { none: [], miniband: ['Bandas elásticas'], bands: ['Bandas elásticas'], weights: ['Mancuernas'] };
/** Slugs that belong to one band type, so short and long band routines never share an exercise. */
export const bandSlugs = { miniband: new Set(Object.values(equipment.miniband).flat(2)), bands: new Set([...Object.values(equipment.bands).flat(2), ...stretchExtras.bands]) };

/** label, base reps, base rest (s), base hold (s), target minutes. */
// Inicial unchanged; Principiante medium; Intermedio and Avanzado high-intensity (~40 min, more reps, short rests, 3 sets).
export const programLevels = [['Inicial', 8, 45, 20, 15], ['Principiante', 12, 35, 30, 24], ['Intermedio', 15, 25, 40, 38], ['Avanzado', 18, 20, 45, 42]] as const;
export const targetMinutes = (week: number, li = 0) => (programLevels[li]?.[4] ?? 15) + Math.floor((week - 1) / 3);
export const planMinutes = (ex: PlanExercise[]) => Math.ceil(ex.reduce((a, e, i) => a + e.sets.reduce((b, s, j) => b + (e.mode === 'time' ? s.reps : s.reps * 3) + (i < ex.length - 1 || j < e.sets.length - 1 ? s.rest : 0), 0), 0) / 60);

const rotate = <T,>(list: T[], n: number) => list.length ? [...list.slice(n % list.length), ...list.slice(0, n % list.length)] : list;
/** Own tier first (rotated by week/day), then easier tiers; never harder ones. */
const poolFor = (tiers: Tiers, li: number, seed: number) => [...new Set([...rotate(tiers[li]!, seed), ...tiers.slice(0, li).reverse().flatMap(t => rotate(t, seed))])].filter(s => bySlug.has(s));
function entry(slug: string, day: number, sets: number, reps: number, rest: number, hold?: number): PlanExercise[] {
  const x = bySlug.get(slug)!; const time = hold !== undefined || timed.has(slug);
  const base = { day, name: x[1]!, group: groups[x[2]!] ?? 'Cardio', mode: time ? 'time' as const : 'reps' as const, note: x[6] ?? '', videoUrl: `${MOVEKIT_BASE}/${slug}.mp4`, sets: Array.from({ length: sets }, () => ({ kg: 0, reps: time ? (hold ?? reps) : reps, rest })) };
  return sided.has(slug) ? [{ ...base, side: 1 }, { ...base, side: 2, sets: base.sets.map(s => ({ ...s })) }] : [base];
}

function buildDay(week: number, li: number, day: number, material: ProgramMaterial): PlanExercise[] {
  const focus = dayFocusOf(day);
  if (focus === 'walk') return [{ day, name: WALK_NAME, group: 'Cardio', mode: 'time', note: 'Camina a paso ligero durante 30 minutos. No necesitas video: marca la casilla cuando termines.', sets: [{ kg: 0, reps: 1800, rest: 0 }] }];
  const [, r0, rest0, h0] = programLevels[li]!;
  const target = (focus === 'stretch' ? Math.min(targetMinutes(week, li), 25) : targetMinutes(week, li)) * 60;
  const seed = week * 3 + day;
  const warm = rotate(warmups[focus], seed).slice(0, focus === 'stretch' ? 2 : 3).flatMap(s => entry(s, day, 1, 0, 30, 30));
  const out = [...warm];
  const total = (list: PlanExercise[]) => planMinutes(list) * 60;
  if (focus === 'stretch') {
    const flow = [...rotate(stretchExtras[material], seed), ...rotate(stretchFlow, seed)].filter(s => bySlug.has(s));
    for (const s of flow) { if (total(out) >= target) break; out.push(...entry(s, day, 2, 0, 30, 30)); }
    return out;
  }
  const reps = r0 + Math.floor((week - 1) / 2), rest = li >= 2 ? 60 : 30, hold = h0 + 2 * Math.floor((week - 1) / 2);
  const sets = li >= 2 ? 3 : 2;
  const bw = poolFor(bodyweight[focus], li, seed);
  const kit = material === 'none' ? [] : poolFor(equipment[material][focus], li, seed);
  // Equipment first, alternating with bodyweight so routines can mix with bodyweight only.
  const picks: string[] = [];
  for (let i = 0; picks.length < kit.length + bw.length; i++) { const k = kit[i], b = bw[i]; if (k) picks.push(k); if (b) picks.push(b); if (!k && !b) break; }
  const cool = rotate(cooldowns[focus], seed).slice(0, 2).flatMap(s => entry(s, day, 1, 0, 30, 30));
  const main: PlanExercise[] = [];
  for (const s of picks) {
    if (total([...out, ...main, ...cool]) >= target || main.length >= (li >= 2 ? 18 : 10)) break;
    main.push(...entry(s, day, sets, reps, rest, timed.has(s) ? hold : undefined));
  }
  return [...out, ...main, ...cool];
}

function build(week: number, li: number, material: ProgramMaterial): WorkoutPlan {
  const [label] = programLevels[li]!;
  const name = programMaterials.find(m => m.id === material)!.label;
  const exercises = Array.from({ length: 7 }, (_, i) => buildDay(week, li, i + 1, material)).flat();
  return { id: `bf-w${week}-${label.toLowerCase()}${material === 'none' ? '' : `-${material}`}`, title: `Semana ${week} · ${label}`, description: `${name} · ≈${targetMinutes(week, li)} min`, days: 7, goal: 'Fuerza', level: label, exercises };
}
const cache = new Map<string, WorkoutPlan[]>();
export function programPlansFor(week: number, material: ProgramMaterial) {
  const k = `${week}-${material}`;
  if (!cache.has(k)) cache.set(k, programLevels.map((_, i) => build(week, i, material)));
  return cache.get(k)!;
}
export const programPlans = (week: number) => programPlansFor(week, 'none');
/** Official week id → its week number. */
export const officialWeek = (id: string) => { const m = /^bf-w(\d+)-/.exec(id); return m ? Number(m[1]) : null; };
export const allOfficialPlans = () => Array.from({ length: 10 }, (_, i) => programPlans(i + 1)).flat().map(p => ({ ...p, programWeek: officialWeek(p.id) }));
/** Staff rows replace the official routine they name; other week rows are extra routines in their level. */
export function mergeProgram(official: WorkoutPlan[], rows: WorkoutPlan[]) {
  const over = new Map(rows.filter(r => r.replaces).map(r => [r.replaces!, r]));
  return [...official.map(p => over.get(p.id) ?? p), ...rows.filter(r => !r.replaces || !official.some(p => p.id === r.replaces))];
}
