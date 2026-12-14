import { describe, expect, it } from 'vitest';

import { sections } from '../components/ces/model';
import { secondarySections } from '../components/ces/mobile-menu';
import { translate } from '../components/ces/translations';

describe('Member navigation', () => {
  it('shows the weekly league as Desafíos instead of the community destination', () => {
    expect(sections.map(([slug]) => slug)).toContain('desafios');
    expect(sections.map(([slug]) => slug)).not.toContain('comunidad');
    expect(sections.find(([slug]) => slug === 'desafios')?.[1]).toBe('Desafíos');
  });

  it('lists Comunidad directly above Soporte técnico in Mi espacio', () => {
    const slugs = secondarySections.map(([slug]) => slug);
    expect(slugs.indexOf('comunidad')).toBe(slugs.indexOf('soporte') - 1);
  });

  it('translates the new destination label', () => {
    expect(translate('Desafíos', 'en')).toBe('Challenges');
    expect(translate('Desafíos', 'fr')).toBe('Défis');
    expect(translate('Desafíos', 'pt')).toBe('Desafios');
    expect(translate('Desafíos', 'es')).toBe('Desafíos');
  });
});
