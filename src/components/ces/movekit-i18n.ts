import source from './movekit-catalog.json';
import translations from './movekit-translations.json';

type Language = 'en' | 'es' | 'fr' | 'pt';
type LocalizedExercise = Record<'es' | 'fr' | 'pt', string[]>;
const catalogTranslations = translations as Record<string, LocalizedExercise>;
const exact = new Map<string, { slug: string; field: 0 | 1; original: string }>();
for (const [slug, name, , , , , instructions] of source) {
  if (!slug || !name || !instructions) continue;
  exact.set(name, { slug, field: 0, original: name });
  exact.set(instructions, { slug, field: 1, original: instructions });
}

// Exact catalog strings only; stored identities and free-form coach text stay unchanged.
export function translateMoveKit(text: string, language: Language): string | undefined {
  const entry = exact.get(text);
  if (!entry) return undefined;
  if (language === 'en') return entry.original;
  return catalogTranslations[entry.slug]?.[language]?.[entry.field] ?? entry.original;
}

export function matchesExerciseSearch(query: string, values: string[]): boolean {
  const normalize = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase().trim();
  return normalize(values.join(' ')).includes(normalize(query));
}