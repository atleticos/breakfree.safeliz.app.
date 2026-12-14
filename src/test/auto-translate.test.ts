import { describe, expect, it } from 'vitest';
import { translate, translateExact } from '../components/ces/translations';
import { fastVideo, videoPoster } from '../components/ces/movekit-media';
import { onboardingPending, onboardingSteps } from '../components/ces/onboarding';
import { metricReference } from '../lib/metric-references';

describe('whole-text screen translation', () => {
  it('translates the language question into every language and leaves Spanish alone', () => {
    const q = '¿En qué idioma quieres usar la app?';
    expect(translateExact(q, 'es')).toBeNull();
    for (const lang of ['en', 'fr', 'pt'] as const) { const out = translateExact(q, lang); expect(out).not.toBeNull(); expect(out).not.toBe(q); expect(translate(q, lang)).toBe(out); }
  });
  it('keeps surrounding spaces and never touches text it does not know as a whole', () => {
    expect(translateExact('  Siguiente ', 'en')).toBe('  Next ');
    expect(translateExact('Hola equipo, hoy entrené con Siguiente fuerza', 'en')).toBeNull();
    expect(translateExact('42', 'en')).toBeNull();
  });
});
describe('exercise clips', () => {
  const original = 'https://pub-1a5b660826b4468a89d09fcf740e66b9.r2.dev/seated-ankle-circles.mp4';
  it('serves the light copy and a poster for MoveKit clips', () => {
    expect(fastVideo(original)).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]{36}\/seated-ankle-circles\.mp4$/);
    expect(videoPoster(original)).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]{36}\/seated-ankle-circles\.webp$/);
  });
  it('leaves other videos untouched', () => {
    expect(fastVideo('https://example.com/a.mp4')).toBe('https://example.com/a.mp4');
    expect(videoPoster('https://example.com/a.mp4')).toBeUndefined();
  });
});
describe('initial questions', () => {
  it('are asked again after every new sign-in', () => {
    expect(onboardingPending(null, '2026-12-13T10:00:00Z')).toBe(true);
    expect(onboardingPending('2026-12-13T10:00:00Z', '2026-12-13T10:00:00Z')).toBe(false);
    expect(onboardingPending('2026-12-13T10:00:00Z', '2026-12-14T08:00:00Z')).toBe(true);
  });
});
describe('muscle mass sheet', () => {
  it('shows the printed rows without marking a category for a value in kilos', () => {
    const ref = metricReference('muscle_mass', 30, null, { sex: 'femenino', age: 30 });
    expect(ref.tables[0]?.rows[0]?.cells).toEqual(['18-39', '< 24.3', '24.3 - 30.3', '30.4 - 35.3', '> 35.4']);
    expect(ref.status).toBeNull();
  });
});

describe('onboarding screens', () => {
  it('asks members for birth date, work type and health app, each on its own screen', () => {
    expect(onboardingSteps(true)).toEqual(['language', 'photo', 'birth', 'weight', 'height', 'work', 'sitting_hours', 'sleep_hours', 'health']);
  });
  it('asks staff only for language and photo', () => expect(onboardingSteps(false)).toEqual(['language', 'photo']));
});
