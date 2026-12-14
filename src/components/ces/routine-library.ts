export const levels = [
  { id: 'inicial', label: 'Inicial', reps: 8, rir: 4, load: 0.4, rest: 90 },
  { id: 'principiante', label: 'Principiante', reps: 10, rir: 3, load: 0.6, rest: 75 },
  { id: 'intermedio', label: 'Intermedio', reps: 12, rir: 2, load: 1, rest: 60 },
  { id: 'avanzado', label: 'Avanzado', reps: 15, rir: 1, load: 1.4, rest: 45 },
] as const;
export const materials = [
  { id: 'none', label: 'Sin material' },
  { id: 'dumbbells', label: 'Mancuernas' },
  { id: 'bands', label: 'Bandas elásticas' },
  { id: 'gym', label: 'Gimnasio' },
] as const;
type Focus = 'inferior' | 'superior' | 'core';
type Base = { name: string; focus: Focus; kg: number };
const stock: Record<string, Base[]> = {
  none: [
    { name: 'Sentadilla con peso corporal', focus: 'inferior', kg: 0 }, { name: 'Zancada alterna', focus: 'inferior', kg: 0 }, { name: 'Puente de glúteo', focus: 'inferior', kg: 0 },
    { name: 'Flexiones', focus: 'superior', kg: 0 }, { name: 'Fondos en silla', focus: 'superior', kg: 0 }, { name: 'Remo invertido en mesa', focus: 'superior', kg: 0 },
    { name: 'Plancha', focus: 'core', kg: 0 }, { name: 'Escaladores', focus: 'core', kg: 0 }, { name: 'Bicho muerto', focus: 'core', kg: 0 },
  ],
  dumbbells: [
    { name: 'Sentadilla goblet', focus: 'inferior', kg: 12 }, { name: 'Peso muerto rumano', focus: 'inferior', kg: 16 }, { name: 'Zancada con mancuernas', focus: 'inferior', kg: 8 },
    { name: 'Remo con mancuerna', focus: 'superior', kg: 10 }, { name: 'Press de hombros', focus: 'superior', kg: 6 }, { name: 'Press de pecho en suelo', focus: 'superior', kg: 10 },
    { name: 'Giro ruso con mancuerna', focus: 'core', kg: 4 }, { name: 'Paseo del granjero', focus: 'core', kg: 14 }, { name: 'Plancha con remo', focus: 'core', kg: 6 },
  ],
  bands: [
    { name: 'Sentadilla con banda', focus: 'inferior', kg: 0 }, { name: 'Patada de glúteo con banda', focus: 'inferior', kg: 0 }, { name: 'Paso lateral con banda', focus: 'inferior', kg: 0 },
    { name: 'Remo con banda', focus: 'superior', kg: 0 }, { name: 'Aperturas con banda', focus: 'superior', kg: 0 }, { name: 'Press con banda', focus: 'superior', kg: 0 },
    { name: 'Pallof press', focus: 'core', kg: 0 }, { name: 'Leñador con banda', focus: 'core', kg: 0 }, { name: 'Plancha con banda', focus: 'core', kg: 0 },
  ],
  gym: [
    { name: 'Prensa de piernas', focus: 'inferior', kg: 60 }, { name: 'Sentadilla con barra', focus: 'inferior', kg: 30 }, { name: 'Hip thrust', focus: 'inferior', kg: 40 },
    { name: 'Jalón al pecho', focus: 'superior', kg: 30 }, { name: 'Press de banca', focus: 'superior', kg: 25 }, { name: 'Remo en polea', focus: 'superior', kg: 30 },
    { name: 'Rueda abdominal', focus: 'core', kg: 0 }, { name: 'Crunch en polea', focus: 'core', kg: 15 }, { name: 'Elevación de piernas', focus: 'core', kg: 0 },
  ],
};
const plans: { title: string; focus: Focus[] }[] = [
  { title: 'Full body', focus: ['inferior', 'superior', 'core'] },
  { title: 'Tren inferior', focus: ['inferior', 'inferior', 'core'] },
  { title: 'Tren superior', focus: ['superior', 'superior', 'core'] },
  { title: 'Core y estabilidad', focus: ['core', 'inferior', 'core'] },
  { title: 'Fuerza total', focus: ['superior', 'inferior', 'superior'] },
  { title: 'Piernas y glúteos', focus: ['inferior', 'inferior', 'inferior'] },
  { title: 'Movilidad activa', focus: ['core', 'superior', 'inferior'] },
];
export type DayExercise = { name: string; videoUrl?: string | undefined; reps: number; kg: number; rir: number; rest: number };
/** Always three exercises × three sets so completion ids stay `${index}-${set}`. */
export function routineFor(week: number, day: number, levelId: string, materialId: string) {
  const level = levels.find(l => l.id === levelId) ?? levels[0];
  const pool = (stock[materialId] ?? stock['none'])!;
  const plan = plans[(day - 1) % 7]!;
  const used = new Set<string>();
  const exercises: DayExercise[] = plan.focus.map((focus, i) => {
    const options = pool.filter(e => e.focus === focus && !used.has(e.name));
    const pick = options[(week + day + i) % options.length]!;
    used.add(pick.name);
    return { name: pick.name, videoUrl: routineVideo(pick.name), reps: level.reps + Math.floor((week - 1) / 3), kg: Math.round(pick.kg * level.load), rir: level.rir, rest: level.rest };
  });
  return { title: plan.title, level, exercises: exercises.filter(e => !!e.videoUrl) };
}
const MK = 'https://pub-1a5b660826b4468a89d09fcf740e66b9.r2.dev';
/** MoveKit video slug for each automatic-routine exercise, so continuous playback works on every program day. */
const videoSlugs: Record<string, string> = {
  'Sentadilla con peso corporal': 'bodyweight-squat', 'Zancada alterna': 'bodyweight-alternating-reverse-lunges', 'Puente de glúteo': 'glute-bridge',
  'Flexiones': 'push-up', 'Fondos en silla': 'bench-dips', 'Remo invertido en mesa': 'inverted-row', 'Plancha': 'front-plank', 'Escaladores': 'mountain-climber', 'Bicho muerto': 'dead-bug',
  'Sentadilla goblet': 'dumbbell-goblet-squat', 'Peso muerto rumano': 'kickstand-dumbbell-romanian-deadlift', 'Zancada con mancuernas': 'dumbbell-walking-lunges',
  'Remo con mancuerna': 'dumbbell-row-unilateral', 'Press de hombros': 'standing-dumbbell-overhead-press', 'Press de pecho en suelo': 'floor-press',
  'Giro ruso con mancuerna': 'dumbbell-russian-twist', 'Paseo del granjero': 'dumbbell-farmer-carry', 'Plancha con remo': 'kettlebell-renegade-rows',
  'Sentadilla con banda': 'band-squat', 'Patada de glúteo con banda': 'cable-bench-straight-leg-kickback', 'Paso lateral con banda': 'band-hip-abduction',
  'Remo con banda': 'band-row', 'Press con banda': 'band-overhead-press', 'Pallof press': 'pallof-press', 'Leñador con banda': 'band-wood-chopper',
  'Prensa de piernas': 'machine-leg-press', 'Sentadilla con barra': 'barbell-squat', 'Hip thrust': 'barbell-hip-thrust', 'Jalón al pecho': 'lat-pulldown',
  'Press de banca': 'barbell-bench-press', 'Remo en polea': 'cable-row-bar-standing-row', 'Crunch en polea': 'kneeling-cable-crunch', 'Elevación de piernas': 'captains-chair-knee-raise',
};
export const routineVideo = (name: string) => videoSlugs[name] ? `${MK}/${videoSlugs[name]}.mp4` : undefined;
