import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DEFAULT_METRICS } from '@/lib/body-metric-definitions';
import { getClientMetrics, saveClientMetrics } from '@/lib/client-metrics.functions';
import { clientMetricsSchema } from '@/lib/client-metrics-schema';
import { useAccountSettings } from './account-settings';

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function ClientMetricsEditor({ memberId }: { memberId: string }) {
  const { t, settings } = useAccountSettings();
  const qc = useQueryClient();
  const query = useQuery({ queryKey: ['client-metrics', memberId], queryFn: () => getClientMetrics({ data: { memberId } }), retry: false });
  const [date, setDate] = useState(today);
  const [values, setValues] = useState<Record<string, { value: string; value2: string }>>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const next: typeof values = {};
    for (const entry of query.data ?? []) {
      if (entry.measured_on === date && !next[entry.metric]) next[entry.metric] = { value: String(entry.value), value2: entry.value2 === null ? '' : String(entry.value2) };
    }
    setValues(next);
  }, [date, query.data]);
  const change = (metric: string, key: 'value' | 'value2', value: string) => setValues(prev => ({ ...prev, [metric]: { value: '', value2: '', ...prev[metric], [key]: value } }));
  async function save() {
    const entries = DEFAULT_METRICS.flatMap(m => {
      const row = values[m.id];
      if (!row || (!row.value.trim() && !row.value2.trim())) return [];
      return [{ metric: m.id, value: row.value.trim() ? Number(row.value.replace(',', '.')) : NaN, value2: m.dual && row.value2.trim() ? Number(row.value2.replace(',', '.')) : null }];
    });
    const parsed = clientMetricsSchema.safeParse({ memberId, date, entries });
    if (!parsed.success) { toast.error(t('Introduce un valor válido.')); return; }
    setBusy(true);
    try {
      await saveClientMetrics({ data: parsed.data });
      await Promise.all([qc.invalidateQueries({ queryKey: ['client-metrics', memberId] }), qc.invalidateQueries({ queryKey: ['body-metrics', memberId] })]);
      toast.success(t('Guardado.'));
    } catch (error) { toast.error(t(error instanceof Error ? error.message : 'No se pudo guardar.')); }
    finally { setBusy(false); }
  }
  if (query.isPending) return <p>{t('Cargando…')}</p>;
  if (query.isError) return <div role="alert" className="grid gap-3"><p>{t(query.error.message)}</p><Button variant="outline" onClick={() => void query.refetch()}>{t('Reintentar')}</Button></div>;
  const dates = [...new Set((query.data ?? []).map(entry => entry.measured_on))];
  return <form className="grid gap-4" onSubmit={event => { event.preventDefault(); void save(); }}>
    <label className="grid gap-1 text-sm">{t('Fecha')}<Input type="date" required value={date} onChange={e => setDate(e.target.value)} disabled={busy} /></label>
    <div className="grid gap-3 sm:grid-cols-2">{DEFAULT_METRICS.map(m => <div key={m.id} className="grid content-start gap-1 text-sm">
      <label htmlFor={`metric-${m.id}`}>{t(m.label)} ({m.unit})</label>
      <div className="flex min-w-0 items-center gap-2"><Input id={`metric-${m.id}`} className="min-w-0" type="number" step={m.step ?? 0.1} value={values[m.id]?.value ?? ''} disabled={busy} onChange={e => change(m.id, 'value', e.target.value)} aria-label={m.dual ? t('Sistólica') : t(m.label)} />
        {m.dual && <><span>/</span><Input className="min-w-0" type="number" step={1} aria-label={t('Diastólica')} value={values[m.id]?.value2 ?? ''} disabled={busy} onChange={e => change(m.id, 'value2', e.target.value)} /></>}
      </div>
    </div>)}</div>
    <Button type="submit" disabled={busy}>{t('Guardar cambios')}</Button>
    {dates.length > 0 && <section className="grid gap-2"><h3 className="font-semibold">{t('Historial')}</h3>{dates.map(d => <Button key={d} type="button" variant={date === d ? 'secondary' : 'outline'} disabled={busy} onClick={() => setDate(d)}>{new Date(`${d}T12:00:00`).toLocaleDateString(settings.language)}</Button>)}</section>}
  </form>;
}