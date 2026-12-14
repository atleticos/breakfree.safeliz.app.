import { describe, it, expect } from 'vitest';
import { programPlans, mergeProgram } from '@/components/ces/program-routines';
describe('staff-edited program routines', () => {
  const official = programPlans(1);
  it('an edited routine replaces its original', () => {
    const edited = { ...official[0]!, id: 'x', title: 'Editada', replaces: official[0]!.id };
    const out = mergeProgram(official, [edited]);
    expect(out.length).toBe(4); expect(out[0]!.title).toBe('Editada');
  });
  it('a new routine for the week is added', () => {
    expect(mergeProgram(official, [{ ...official[1]!, id: 'n', replaces: null }]).length).toBe(5);
  });
});
