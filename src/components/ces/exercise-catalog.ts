import { videoPoster } from './movekit-media';
import { routineVideo } from './routine-library';
import legs from '@/assets/exercises/legs.jpg';
import glutes from '@/assets/exercises/glutes.jpg';
import back from '@/assets/exercises/back.jpg';
import chest from '@/assets/exercises/chest.jpg';
import shoulders from '@/assets/exercises/shoulders.jpg';
import arms from '@/assets/exercises/arms.jpg';
import core from '@/assets/exercises/core.jpg';
import cardio from '@/assets/exercises/cardio.jpg';

export type Pattern = 'legs' | 'glutes' | 'back' | 'chest' | 'shoulders' | 'arms' | 'core' | 'cardio';
export type CatalogExercise = { name: string; group: string; material: string; pattern: Pattern; level: string; goal: string; id?: string; instructions?: string; image?: string; custom?: boolean; videoUrl?: string };
export const catalogGroups = ['Piernas','Glúteos','Espalda','Pecho','Hombros','Brazos','Abdomen','Cardio'] as const;
export const catalogLevels = ['Principiante','Intermedio','Avanzado'] as const;
export const catalogGoals = ['Fuerza','Hipertrofia','Pérdida de grasa','Salud y movilidad'] as const;
const hard=/búlgara|dominadas$|turkish|burpee|pike|diamante|declinadas|frontal|clean|thruster|rueda|hollow|salto/i;const easy=/rodillas|inclinadas|pared|marcha|círculos|clamshell|puente de glúteo|asistidas|elevación de talones|bicho|superman|saludo|elíptica|bicicleta/i;
const images: Record<Pattern, string> = { legs, glutes, back, chest, shoulders, arms, core, cardio };
const groups: Record<Pattern, string> = { legs: 'Piernas', glutes: 'Glúteos', back: 'Espalda', chest: 'Pecho', shoulders: 'Hombros', arms: 'Brazos', core: 'Abdomen', cardio: 'Cardio' };
export const catalogMaterials = ['Sin material', 'Mancuernas', 'Kettlebell', 'Bandas elásticas', 'Barra', 'Máquina / polea', 'Banco', 'Fitball'] as const;

const raw: Record<string, [Pattern, string][]> = {
  'Sin material': [
    ['legs','Sentadilla con peso corporal'],['legs','Zancada alterna'],['legs','Zancada inversa'],['legs','Sentadilla búlgara'],['legs','Sentadilla isométrica en pared'],['legs','Elevación de talones'],['legs','Sentadilla sumo'],['legs','Step-up a silla'],
    ['glutes','Puente de glúteo'],['glutes','Puente a una pierna'],['glutes','Patada de glúteo en cuadrupedia'],['glutes','Abducción lateral tumbado'],['glutes','Clamshell'],
    ['chest','Flexiones'],['chest','Flexiones con rodillas'],['chest','Flexiones inclinadas'],['chest','Flexiones declinadas'],['chest','Flexiones diamante'],
    ['arms','Fondos en silla'],['back','Remo invertido en mesa'],['back','Superman'],['back','Nadador en suelo'],['shoulders','Pike push-up'],['shoulders','Círculos de brazos'],
    ['core','Plancha'],['core','Plancha lateral'],['core','Bicho muerto'],['core','Crunch'],['core','Bicicleta abdominal'],['core','Elevación de piernas'],['core','Hollow hold'],['core','Toques de hombro en plancha'],['core','Molino'],
    ['cardio','Escaladores'],['cardio','Jumping jacks'],['cardio','Burpees'],['cardio','Rodillas al pecho'],['cardio','Marcha en el sitio'],['cardio','Saltos de tijera'],['cardio','Sentadilla con salto'],['cardio','Saludo al sol'],
  ],
  'Mancuernas': [
    ['legs','Sentadilla goblet'],['legs','Zancada con mancuernas'],['legs','Sentadilla búlgara con mancuernas'],['legs','Step-up con mancuernas'],['glutes','Peso muerto rumano'],['glutes','Hip thrust con mancuerna'],
    ['back','Remo con mancuerna'],['back','Remo a dos brazos'],['back','Pullover con mancuerna'],['chest','Press de pecho en suelo'],['chest','Press de banca con mancuernas'],['chest','Aperturas con mancuernas'],
    ['shoulders','Press de hombros'],['shoulders','Press militar'],['shoulders','Elevaciones laterales'],['shoulders','Elevaciones frontales'],['shoulders','Pájaros'],['shoulders','Press Arnold'],
    ['arms','Curl de bíceps alterno'],['arms','Curl martillo'],['arms','Extensión de tríceps sobre la cabeza'],['arms','Patada de tríceps'],
    ['core','Giro ruso con mancuerna'],['core','Paseo del granjero'],['core','Plancha con remo'],['core','Leñador con mancuerna'],['cardio','Thruster con mancuernas'],
  ],
  'Kettlebell': [['glutes','Swing con kettlebell'],['legs','Sentadilla goblet con kettlebell'],['glutes','Peso muerto con kettlebell'],['shoulders','Press con kettlebell'],['back','Remo con kettlebell'],['core','Turkish get-up'],['cardio','Clean con kettlebell'],['core','Halo con kettlebell']],
  'Bandas elásticas': [
    ['legs','Sentadilla con banda'],['glutes','Patada de glúteo con banda'],['glutes','Paso lateral con banda'],['glutes','Puente con banda'],['back','Remo con banda'],['back','Face pull con banda'],['back','Jalón con banda'],
    ['chest','Aperturas con banda'],['chest','Press con banda'],['shoulders','Elevación lateral con banda'],['arms','Curl con banda'],['arms','Extensión de tríceps con banda'],['core','Pallof press'],['core','Leñador con banda'],['core','Plancha con banda'],
  ],
  'Barra': [['legs','Sentadilla con barra'],['legs','Sentadilla frontal'],['glutes','Peso muerto con barra'],['glutes','Hip thrust'],['back','Remo con barra'],['chest','Press de banca'],['chest','Press inclinado con barra'],['shoulders','Press militar con barra'],['arms','Curl con barra'],['back','Dominadas'],['back','Dominadas asistidas']],
  'Máquina / polea': [['legs','Prensa de piernas'],['legs','Extensión de cuádriceps'],['legs','Curl femoral'],['glutes','Abductores en máquina'],['back','Jalón al pecho'],['back','Remo en polea'],['chest','Press de pecho en máquina'],['chest','Cruce de poleas'],['arms','Extensión de tríceps en polea'],['core','Crunch en polea'],['cardio','Remo ergómetro'],['cardio','Bicicleta estática'],['cardio','Cinta inclinada'],['cardio','Elíptica']],
  'Banco': [['arms','Fondos en banco'],['back','Remo en banco inclinado'],['chest','Press inclinado con mancuernas'],['legs','Step-up a banco'],['glutes','Hip thrust en banco']],
  'Fitball': [['core','Crunch en fitball'],['core','Plancha en fitball'],['glutes','Curl femoral en fitball'],['back','Hiperextensión en fitball'],['legs','Sentadilla en pared con fitball']],
};
export const exerciseCatalog: CatalogExercise[] = Object.entries(raw).flatMap(([material, list]) => list.map(([pattern, name]) => ({ name, pattern, material, group: groups[pattern], level: hard.test(name) ? 'Avanzado' : easy.test(name) ? 'Principiante' : 'Intermedio', goal: pattern === 'cardio' ? 'Pérdida de grasa' : /saludo|círculos|movilidad|clamshell|bicho|pallof|superman|nadador/i.test(name) ? 'Salud y movilidad' : material === 'Sin material' || material === 'Bandas elásticas' || material === 'Fitball' ? 'Fuerza' : 'Hipertrofia' })));
export const MOVEKIT_BASE = 'https://pub-1a5b660826b4468a89d09fcf740e66b9.r2.dev';
import movekit from './movekit-catalog.json';
export const movekitCatalog: CatalogExercise[] = (movekit as [string, string, Pattern, string, string, string, string][]).map(([slug, name, pattern, material, level, goal, instructions]) => ({ id: `mk-${slug}`, name, pattern, group: groups[pattern], material, level, goal, instructions, image: `${MOVEKIT_BASE}/${slug}.png`, videoUrl: `${MOVEKIT_BASE}/${slug}.mp4` }));
export const patternForGroup = (g: string): Pattern => (Object.entries(groups).find(([, v]) => v === g)?.[0] as Pattern) ?? 'legs';
const byName = new Map(exerciseCatalog.map(e => [e.name.toLowerCase(), e]));
function guess(name: string): Pattern {
  const n = name.toLowerCase();
  if (/plancha|crunch|abdominal|giro|bicho|pallof|leñador|molino|hollow|rueda|granjero/.test(n)) return 'core';
  if (/escalador|jumping|burpee|marcha|salto|cardio|cinta|bici|elíptica|saludo/.test(n)) return 'cardio';
  if (/glúteo|hip|puente|rumano|peso muerto|patada|swing|abduc/.test(n)) return 'glutes';
  if (/remo|jalón|dominada|superman|face/.test(n)) return 'back';
  if (/flexion|banca|pecho|apertura|cruce/.test(n)) return 'chest';
  if (/hombro|militar|lateral|arnold|pájaro/.test(n)) return 'shoulders';
  if (/curl|tríceps|bíceps|fondos/.test(n)) return 'arms';
  return 'legs';
}
const mkByName = new Map(movekitCatalog.map(e => [e.name.toLowerCase(), e.image!]));
const mkByVideoUrl = new Map(movekitCatalog.map(e => [e.videoUrl!, e] as const));
const mkEntryByName = new Map(movekitCatalog.map(e => [e.name.toLowerCase(), e] as const));
const posterFromVideo = (v?: string) => v && v.startsWith(MOVEKIT_BASE) && v.endsWith('.mp4') ? videoPoster(v) ?? v.replace(/\.mp4$/, '.png') : undefined;
/** Official MoveKit poster when known (by video, stored name or Spanish routine name); generic group photo otherwise. */
export function exerciseImage(name: string, videoUrl?: string) { return posterFromVideo(videoUrl) ?? mkByName.get(name.toLowerCase()) ?? posterFromVideo(routineVideo(name)) ?? images[byName.get(name.toLowerCase())?.pattern ?? guess(name)]; }
/**
 * Small bundled photo for thumbnails and player backdrops. The official MoveKit poster is a
 * ~4 MB PNG, so it must never be fetched for a 44 px square or as a video poster.
 */
export function exerciseThumb(name: string, videoUrl?: string) {
  const alt = routineVideo(name);
  const known = (videoUrl ? mkByVideoUrl.get(videoUrl) : undefined)
    ?? mkEntryByName.get(name.toLowerCase())
    ?? (alt ? mkByVideoUrl.get(alt) : undefined);
  return images[known?.pattern ?? byName.get(name.toLowerCase())?.pattern ?? guess(name)];
}
