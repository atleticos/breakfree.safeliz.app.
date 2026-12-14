import { dailyProgramContent } from '@/components/ces/program-content';

type Passage = { week: number; source: string; text: string };
const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const stop = new Set('el la los las de del y o a en un una que es por para con como mi me se su sus al lo mas pero si no the and of to in is for on with what how why my semana week dia day'.split(' '));
const terms = (s: string) => normalize(s).split(/[^a-z0-9ñ]+/).filter(w => w.length > 2 && !stop.has(w));

async function magazinePassages(lang: 'es' | 'en'): Promise<Passage[]> {
  const data: Record<string, string[]> = lang === 'en' ? (await import('./magazine-text-en.json')).default : (await import('./magazine-text-es.json')).default;
  return Object.entries(data).flatMap(([week, chunks]) => chunks.map(text => ({ week: Number(week), source: `Revista semana ${week}`, text })));
}

/** Picks the most relevant published passages (magazines, daily readings, staff medical notes) for a question. */
export async function retrieveProgramContext(question: string, lang: 'es' | 'en', notes: { week: number; medical_notes: string }[], currentWeek?: number) {
  const readings: Passage[] = dailyProgramContent.map(d => ({ week: d.week, source: `Lectura día ${d.absoluteDay}`, text: `${d.title}. ${d.summary} (Tema: ${d.theme})` }));
  const medical: Passage[] = notes.filter(n => n.medical_notes.trim()).map(n => ({ week: n.week, source: `Consejo médico semana ${n.week}`, text: n.medical_notes }));
  const all = [...readings, ...medical, ...(await magazinePassages(lang))];
  const q = terms(question);
  const weekAsked = Number(normalize(question).match(/(?:semana|week)\s*(\d{1,2})/)?.[1]) || undefined;
  const scored = all.map(p => {
    const words = terms(p.text); const set = new Set(words);
    let score = q.reduce((sum, w) => sum + (set.has(w) ? 2 : words.some(x => x.startsWith(w.slice(0, 5))) ? 1 : 0), 0);
    if (weekAsked && p.week === weekAsked) score += 4; else if (currentWeek && p.week === currentWeek) score += 0.5;
    return { p, score };
  }).filter(s => s.score > 0).sort((a, b) => b.score - a.score).slice(0, 10).map(s => s.p);
  return scored.map(p => `[${p.source}] ${p.text}`).join('\n\n');
}
