import { describe, expect, it } from 'vitest';
import { clientMetricsSchema } from '@/lib/client-metrics-schema';

const data = { memberId: '11111111-1111-4111-8111-111111111111', date: '2026-11-27', entries: [{ metric: 'weight', value: 72.4, value2: null }] };
describe('client progress measurements', () => {
  it('retains the recorded value, client and measurement date', () => {
    expect(clientMetricsSchema.parse(data)).toEqual(data);
  });
  it('requires both blood-pressure values', () => {
    expect(clientMetricsSchema.safeParse({ ...data, entries: [{ metric: 'blood_pressure', value: 120, value2: null }] }).success).toBe(false);
    expect(clientMetricsSchema.parse({ ...data, entries: [{ metric: 'blood_pressure', value: 120, value2: 80 }] }).entries).toEqual([{ metric: 'blood_pressure', value: 120, value2: 80 }]);
  });
  it('rejects invalid calendar dates', () => {
    expect(clientMetricsSchema.safeParse({ ...data, date: '2026-02-30' }).success).toBe(false);
  });
  it('rejects duplicate metrics in the same dated batch', () => {
    expect(clientMetricsSchema.safeParse({ ...data, entries: [...data.entries, ...data.entries] }).success).toBe(false);
  });
});