import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Save } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useAccountSettings } from './account-settings';
import { consultationMetrics } from './consultation-metrics';

type Row = { id: string; owner_id: string; client: string; place: string; consulted_on: string; status: string; kit: string; start_on: string | null; delivery: string };
const deliveries: [string, string][] = [['', 'Modalidad de entrega'], ['recogida', 'Recogida en el centro'], ['domicilio', 'Envío a domicilio'], ['mano', 'Entrega en mano'], ['digital', 'Digital']];
const statuses: [string, string][] = [['venta', 'Venta realizada'], ['no_vendido', 'No vendido'], ['programada', 'Programada']];
const kits: [string, string][] = [['', '—'], ['oro', 'Oro'], ['plata', 'Plata'], ['ninguno', 'No ha comprado']];
const key = ['staff', 'consultations'];

export function CoachConsultations({ ownerId, ownerIds, readOnly }: { ownerId?: string; ownerIds?: string[]; readOnly?: boolean } = {}) {
  const { t, settings, saveSettings, ready } = useAccountSettings();
  const qc = useQueryClient();
  const [error, setError] = useState('');
  const [goalDraft, setGoalDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const goalValue = goalDraft ?? (settings.monthlySalesGoal == null ? '' : String(settings.monthlySalesGoal));
  const goal = /^\d+$/.test(goalValue) && Number.isSafeInteger(Number(goalValue)) ? Number(goalValue) : null;
  const team = ownerIds !== undefined;
  const { data = [], isPending, isError } = useQuery({ queryKey: [...key, ownerIds ? [...ownerIds].sort() : ownerId ?? 'me'], queryFn: async () => {
    if (ownerIds && ownerIds.length === 0) return [];
    const owner = ownerId ?? (await supabase.auth.getUser()).data.user?.id;
    if (!owner) return [];
    let query = supabase.from('staff_consultations').select('id,owner_id,client,place,consulted_on,status,kit,start_on,delivery');
    query = ownerIds ? query.in('owner_id', ownerIds) : query.eq('owner_id', owner);
    const { data, error } = await query.order('consulted_on', { ascending: false });
    if (error) throw error; return data as Row[];
  } });
  const { completed, sales: sold, conversion, required } = consultationMetrics(data, goal);
  const rate = conversion === null ? null : Math.round(conversion * 10000) / 100;
  async function saveGoal(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setSaving(true); setSaved(false); setError('');
    try { await saveSettings({ monthlySalesGoal: goal }); setSaved(true); }
    catch { setError('No se pudo guardar el objetivo.'); }
    finally { setSaving(false); }
  }
  async function run(p: PromiseLike<{ error: unknown }>) { setError(''); const { error } = await p; if (error) setError('No se pudo guardar la consulta.'); await qc.invalidateQueries({ queryKey: key }); }
  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; const f = new FormData(form); const v = (k: string) => String(f.get(k) ?? '').trim();
    if (!v('client')) return;
    await run(supabase.from('staff_consultations').insert({ client: v('client'), place: v('place'), ...(v('date') ? { consulted_on: v('date') } : {}), status: v('status'), kit: v('kit'), start_on: v('start') || null, delivery: v('delivery') }));
    form.reset();
  }
  const update = (id: string, patch: Partial<Row>) => run(supabase.from('staff_consultations').update(patch).eq('id', id));
  return <section className="coach-summary-section consult">
    <div className="consult-overview">
      <div className="consult-kpi"><div className={`consult-ring ${rate === null ? 'consult-ring-empty' : ''}`} style={{ ['--p' as string]: `${rate ?? 0}%` }} aria-hidden /><div><span className="coach-muted">{t(team ? 'Conversión total de tus consultores' : 'Efectividad de conversión')}</span><strong>{rate === null || isPending || isError ? '—' : `${rate.toLocaleString(settings.language)}%`}</strong><small className="coach-muted">{sold} {t('ventas')} / {completed} {t('consultas realizadas')}</small>{team && <small className="coach-muted">{ownerIds.length} {t('consultores')}</small>}</div></div>
      {(!ownerId || team) && <form className="consult-goal" onSubmit={e => void saveGoal(e)}>
        <label htmlFor="monthly-sales-goal">{t(team ? 'Objetivo de ventas del equipo por mes' : 'Objetivo de ventas por mes')}</label>
        <div className="consult-goal-input"><input id="monthly-sales-goal" type="number" min="0" step="1" placeholder="—" value={goalValue} disabled={!ready} onChange={e => { setGoalDraft(e.target.value); setSaved(false); }} /><Button type="submit" variant="outline" disabled={!ready || saving || (goalValue !== '' && goal === null)}><Save size={16} />{t(saving ? 'Guardando…' : 'Guardar')}</Button></div>
        {saved && <small role="status" className="coach-muted">{t('Objetivo guardado')}</small>}
        <span className="coach-muted">{t('Evaluaciones necesarias por mes')}</span>
        <strong className="consult-goal-result">{isPending || isError ? '—' : required?.toLocaleString(settings.language) ?? '—'} <small>{t('evaluaciones')}</small></strong>
        {goal !== null && goal > 0 && required === null && !isPending && !isError && <small className="coach-muted">{t('Registra al menos una venta para calcular el objetivo de consultas.')}</small>}
      </form>}
    </div>
    {isPending && <p role="status" className="coach-muted">{t('Cargando…')}</p>}
    {isError && <p role="alert">{t('No se pudieron cargar las consultas.')}</p>}
    <h2>{t('Registro de consultas realizadas')}</h2>
    {!readOnly && <form className="consult-form" onSubmit={e => void add(e)}>
      <input name="client" required maxLength={200} placeholder={t('Cliente')} aria-label={t('Cliente')} />
      <input name="place" maxLength={200} placeholder={t('Lugar')} aria-label={t('Lugar')} />
      <input name="date" type="date" aria-label={t('Fecha de consulta')} defaultValue={new Date().toISOString().slice(0, 10)} />
      <select name="status" defaultValue="programada" aria-label={t('Estado de consulta')}>{statuses.map(([v, l]) => <option key={v} value={v}>{t(l)}</option>)}</select>
      <select name="kit" defaultValue="" aria-label={t('Tipo de kit')}>{kits.map(([v, l]) => <option key={v} value={v}>{t(l)}</option>)}</select>
      <label className="consult-start"><span>{t('Lo quiere a partir de')}</span><input name="start" type="date" aria-label={t('Lo quiere a partir de')} /></label>
      <select name="delivery" defaultValue="" aria-label={t('Modalidad de entrega')}>{deliveries.map(([v, l]) => <option key={v} value={v}>{t(l)}</option>)}</select>
      <Button type="submit"><Plus size={16} />{t('Añadir')}</Button>
    </form>}
    {error && <p role="alert">{t(error)}</p>}
    <div className="consult-list">
      {!isPending && !isError && data.length === 0 && <p className="coach-muted">{t('Aún no hay consultas registradas.')}</p>}
      {data.map(r => <div className="consult-row" key={r.id}>
        <strong>{r.client}</strong><span>{r.place || '—'}</span>
        <input type="date" disabled={readOnly} value={r.consulted_on} aria-label={t('Fecha de consulta')} onChange={e => void update(r.id, { consulted_on: e.target.value })} />
        <select disabled={readOnly} className={`consult-pill s-${r.status}`} value={r.status} aria-label={t('Estado de consulta')} onChange={e => void update(r.id, { status: e.target.value })}>{statuses.map(([v, l]) => <option key={v} value={v}>{t(l)}</option>)}</select>
        <select disabled={readOnly} className={`consult-pill k-${r.kit || 'none'}`} value={r.kit} aria-label={t('Tipo de kit')} onChange={e => void update(r.id, { kit: e.target.value })}>{kits.map(([v, l]) => <option key={v} value={v}>{t(l)}</option>)}</select>
        <input type="date" disabled={readOnly} value={r.start_on ?? ''} title={t('Lo quiere a partir de')} aria-label={t('Lo quiere a partir de')} onChange={e => void update(r.id, { start_on: e.target.value || null })} />
        <select disabled={readOnly} className="consult-pill" value={r.delivery} aria-label={t('Modalidad de entrega')} onChange={e => void update(r.id, { delivery: e.target.value })}>{deliveries.map(([v, l]) => <option key={v} value={v}>{t(l)}</option>)}</select>
        {!readOnly && <button className="coach-icon" aria-label={t('Eliminar')} onClick={() => void run(supabase.from('staff_consultations').delete().eq('id', r.id))}><Trash2 size={16} /></button>}
      </div>)}
    </div>
  </section>;
}
