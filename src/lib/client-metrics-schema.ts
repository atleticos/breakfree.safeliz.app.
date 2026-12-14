import { z } from 'zod';
import { DEFAULT_METRICS } from './body-metric-definitions';

export const metricValueSchema = z.object({
  metric: z.string().refine(id => DEFAULT_METRICS.some(m => m.id === id), 'Métrica no válida.'),
  value: z.number().finite().gt(-10000).lt(100000),
  value2: z.number().finite().gt(-10000).lt(100000).nullable(),
}).refine(row => row.metric !== 'blood_pressure' || row.value2 !== null, 'Introduce la presión sistólica y diastólica.');

export const clientMetricsSchema = z.object({
  memberId: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(date => {
    const parsed = new Date(`${date}T12:00:00Z`);
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
  }, 'Fecha no válida.'),
  entries: z.array(metricValueSchema).min(1).max(DEFAULT_METRICS.length)
    .refine(rows => new Set(rows.map(r => r.metric)).size === rows.length, 'Métrica repetida.'),
});