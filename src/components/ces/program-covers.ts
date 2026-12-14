import type { ProgramMaterial } from './program-routines';
import { dayFocusOf } from './program-routines';
import walk from '@/assets/routine-covers/walk.webp';
/** Light WebP covers per material × day focus, two variants alternating by level so neighbouring cards differ. */
const files = import.meta.glob('@/assets/routine-covers/*.webp', { eager: true, import: 'default' }) as Record<string, string>;
const byName = Object.fromEntries(Object.entries(files).map(([k, v]) => [k.split('/').pop()!.replace('.webp', ''), v]));
export function programCover(material: ProgramMaterial, day: number, levelIndex: number) {
  const focus = dayFocusOf(day);
  if (focus === 'walk') return walk;
  return byName[`${material}-${focus}-${levelIndex % 2 ? 'b' : 'a'}`] ?? byName[`none-${focus}-a`]!;
}
/** Warms the browser cache so switching material or opening a routine shows its photo immediately. */
export function preloadCovers(urls: string[]) {
  if (typeof window === 'undefined') return;
  for (const u of new Set(urls)) { const img = new Image(); img.decoding = 'async'; img.src = u; }
}
