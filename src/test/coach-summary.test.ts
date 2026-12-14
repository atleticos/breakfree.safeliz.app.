import { describe, expect, it } from 'vitest';
import { followUpMetrics } from '@/components/ces/coach-summary-model';
import type { UsageMember } from '@/components/ces/coach-stats';
import { consultationMetrics } from '@/components/ces/consultation-metrics';

const now = Date.parse('2026-10-08T12:00:00Z');
describe('monthly sales projections', () => {
  it('excludes scheduled consultations and uses the exact rate before rounding upward', () => {
    expect(consultationMetrics([{status:'venta'}, {status:'no_vendido'}, {status:'no_vendido'}, {status:'programada'}], 7)).toEqual({sales:1, completed:3, conversion:1/3, required:21});
    expect(consultationMetrics([{status:'venta'}, {status:'venta'}, {status:'no_vendido'}], 5).required).toBe(8);
  });
  it('does not invent a conversion when sales or completed consultations are missing', () => {
    expect(consultationMetrics([], 10).required).toBeNull();
    expect(consultationMetrics([{status:'no_vendido'}], 10).required).toBeNull();
    expect(consultationMetrics([], 0).required).toBe(0);
    expect(consultationMetrics([{status:'venta'}], null).required).toBeNull();
  });
  it('combines team totals rather than averaging consultant percentages', () => {
    const rows = [{status:'venta'}, ...Array.from({length:9}, () => ({status:'no_vendido'}))];
    expect(consultationMetrics(rows, 10).required).toBe(100);
  });
});
const member = (id: string, lastActiveAt: string | null, lastSignInAt: string | null = null): UsageMember => ({ id, lastActiveAt, lastSignInAt, name: id, country: null, trainerId: 'coach', joinedAt: '2026-10-01', sex: null, birthDate: null, daysCompleted: 3, workouts: 5, week: 1, posts: 0, messages: 0, purchases: 0 });

describe('consultant follow-up', () => {
  it('alerts at exactly 48 hours and separates recently active clients', () => {
    const result = followUpMetrics([member('recent', '2026-10-08T10:00:00Z'), member('boundary', '2026-10-06T12:00:00Z'), member('older', '2026-10-04T12:00:00Z')], now);
    expect(result.active.map(m => m.id)).toEqual(['recent']);
    expect(result.inactive.map(m => m.id)).toEqual(['boundary', 'older']);
  });
  it('uses verified sign-in fallback and excludes unknown or invalid activity', () => {
    const result = followUpMetrics([member('fallback', null, '2026-10-08T11:00:00Z'), member('unknown', null), member('invalid', 'invalid')], now);
    expect(result.active.map(m => m.id)).toEqual(['fallback']);
    expect(result.unknown).toBe(2);
    expect(result.inactive).toEqual([]);
  });
});