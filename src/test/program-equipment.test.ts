import { describe, it, expect } from 'vitest';
import { programPlansFor } from '@/components/ces/program-routines';
describe('equipment program ids', () => {
  it('ids differ per material and keep the bodyweight id', () => {
    expect(programPlansFor(1, 'none')[0]!.id).toBe('bf-w1-inicial');
    expect(programPlansFor(1, 'bands')[0]!.id).toBe('bf-w1-inicial-bands');
    expect(programPlansFor(1, 'miniband')[0]!.id).toBe('bf-w1-inicial-miniband');
    expect(programPlansFor(1, 'weights')[0]!.id).toBe('bf-w1-inicial-weights');
  });
});
