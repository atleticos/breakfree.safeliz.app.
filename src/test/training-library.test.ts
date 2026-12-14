import { describe, it, expect } from 'vitest';
import { equipmentPlans, equipmentSections, trainingProgramPlans, trainingSessionId } from '@/components/ces/training-library';
import { programPlans } from '@/components/ces/program-routines';
import { movekitCatalog } from '@/components/ces/exercise-catalog';
import { planSessionExercises } from '@/components/ces/workout-plan-days';

describe('training library', () => {
  it('shows all 10 weeks with the same four daily default options', () => {
    const weeks = trainingProgramPlans([]);
    expect(weeks.map(w => w.week)).toEqual([1,2,3,4,5,6,7,8,9,10]);
    for (const w of weeks) {
      expect(w.plans.map(p => p.level)).toEqual(['Inicial','Principiante','Intermedio','Avanzado']);
      for (const p of w.plans) for (let day = 1; day <= 6; day++) expect(planSessionExercises(p, day).length).toBeGreaterThan(0);
    }
  });
  it('provides 3 optional equipment sections without replacing daily defaults', () => {
    expect(equipmentSections.map(s => s.id)).toEqual(['gym','bands','dumbbells']);
    const optional = equipmentPlans();
    expect(optional).toHaveLength(36);
    for (const s of equipmentSections) expect(optional.filter(p => p.equipment === s.id)).toHaveLength(12);
    expect(trainingProgramPlans([])[0]?.plans.map(p => p.id)).toEqual(programPlans(1).map(p => p.id));
  });
  it('every optional routine has six exact equipment-matched videos', () => {
    for (const p of equipmentPlans()) {
      expect(p.exercises).toHaveLength(6);
      const section = equipmentSections.find(s => s.id === p.equipment);
      for (const e of p.exercises) {
        const source = movekitCatalog.find(c => c.videoUrl === e.videoUrl);
        expect(source?.name).toBe(e.name);
        expect(section?.materials.some(m => m === source?.material)).toBe(true);
        expect(e.videoUrl).toMatch(/\.mp4$/);
      }
    }
  });
  it('merges manager changes only into their week and retains daily session identity', () => {
    const original = programPlans(2)[0];
    if (!original) throw new Error('Missing default');
    const edited = { ...original, id: 'saved-edit', replaces: original.id, programWeek: 2 };
    const extra = { ...original, id: 'extra', replaces: null, programWeek: 2 };
    const weeks = trainingProgramPlans([edited, extra]);
    expect(weeks[0]?.plans).toHaveLength(4);
    expect(weeks[1]?.plans).toHaveLength(5);
    expect(weeks[1]?.plans[0]?.id).toBe('saved-edit');
    expect(trainingSessionId(edited, 3)).toBe('plan-saved-edit-d3');
  });
});