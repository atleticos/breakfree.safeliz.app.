import { describe,expect,it } from 'vitest';
import { translate } from '../components/ces/translations';
import { filterRecipes } from '../components/ces/recipe-data';
describe('App translations',()=>{
 it('translates complete labels without translating the English twice',()=>{expect(translate('Comunidad internacional','en')).toBe('International community');expect(translate('Full body · 3 ejercicios','en')).toBe('Full body · 3 exercises');expect(translate('Guardar perfil','es')).toBe('Guardar perfil');});
  it('searches original English recipe text with canonical filters',()=>{expect(filterRecipes('chicken','','','Almuerzo','en')).toHaveLength(0);expect(filterRecipes('oat','Alternativas a los lácteos','','Desayuno','en').map(r=>r.id)).toEqual([20]);});
  it('translates each of the three workout help steps in every language',()=>{
    const steps=['Si quieres hacer la rutina viendo el video, pulsa Play.','Si prefieres ir marcando a mano, toca cada serie a medida que la haces para tildarla como hecha.','Toca el dibujo de un ejercicio para ver su video.'];
    for(const step of steps){
      expect(translate(step,'es')).toBe(step);
      for(const lang of ['en','fr','pt'] as const){
        const out=translate(step,lang);
        expect(out).not.toBe(step);
        expect(out.length).toBeGreaterThan(10);
      }
    }
    expect(translate(steps[0]!,'en')).toBe('To follow the workout with video, tap Play.');
    expect(translate(steps[2]!,'pt')).toBe('Toca na imagem de um exercício para ver o vídeo.');
  });
});
