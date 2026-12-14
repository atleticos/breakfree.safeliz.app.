import { describe, expect, it } from 'vitest';
import source from '../components/ces/movekit-catalog.json';
import translations from '../components/ces/movekit-translations.json';
import { translate, type AppLanguage } from '../components/ces/translations';
import { matchesExerciseSearch, translateMoveKit } from '../components/ces/movekit-i18n';

describe('MoveKit localized catalog', () => {
  const localized = translations as Record<string, Record<'es' | 'fr' | 'pt', string[]>>;
  it('has complete translated names and instructions for every supplied exercise', () => {
    expect(source).toHaveLength(582);
    expect(Object.keys(localized)).toHaveLength(582);
    for (const row of source) {
      const [slug, name, , , , , instructions] = row;
      if (!slug || !name || !instructions) throw new Error('Invalid source row');
      for (const language of ['es', 'fr', 'pt'] as const) {
        const entry = localized[slug]?.[language];
        expect(entry).toHaveLength(2);
        expect(entry?.[0]?.trim().length).toBeGreaterThan(1);
        expect(entry?.[1]?.trim().length).toBeGreaterThan(100);
        expect(translate(name, language)).toBe(entry?.[0]);
        expect(translate(instructions, language)).toBe(entry?.[1]);
        expect(entry?.[1]).not.toBe(instructions);
      }
      expect(translate(name, 'en')).toBe(name);
      expect(translate(instructions, 'en')).toBe(instructions);
    }
  });
  it('switches languages without altering canonical catalog values', () => {
    const row = source[0];
    if (!row?.[1]) throw new Error('Missing first exercise');
    const original = row[1];
    for (const language of ['es', 'en', 'fr', 'pt'] as AppLanguage[]) translate(original, language);
    expect(row[1]).toBe(original);
  });
  it('leaves custom coach notes untouched and searches without accents', () => {
    expect(translateMoveKit('My coach note: keep it comfortable', 'fr')).toBeUndefined();
    expect(matchesExerciseSearch('elevation', ['Élévation des jambes'])).toBe(true);
    expect(matchesExerciseSearch('flexao', ['Flexão de braços'])).toBe(true);
    expect(matchesExerciseSearch('sentadilla', ['Sentadilla con barra', 'Barbell squat'])).toBe(true);
  });
});