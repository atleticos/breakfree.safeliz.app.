import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Plus, Check, X, Trash2, CalendarDays, ListChecks } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useAccountSettings } from './account-settings';

type Ev = { id: string; kind: string; title: string; description: string; place: string; starts_at: string; created_by: string };
type Resp = { event_id: string; user_id: string; attending: boolean | null; done: boolean };
const key = ['staff', 'calendar'];
const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function StaffCalendar() {
  const { t, settings } = useAccountSettings(); const language = settings.language;
  const locale = language;
  const qc = useQueryClient();
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [selected, setSelected] = useState(() => dayKey(new Date()));
  const [error, setError] = useState('');
  const { data } = useQuery({ queryKey: key, queryFn: async () => {
    const uid = (await supabase.auth.getUser()).data.user?.id ?? '';
    const [e, r] = await Promise.all([
      supabase.from('staff_events').select('id,kind,title,description,place,starts_at,created_by').order('starts_at'),
      supabase.from('staff_event_responses').select('event_id,user_id,attending,done'),
    ]);
    if (e.error || r.error) throw new Error('load');
    return { uid, events: e.data as Ev[], responses: r.data as Resp[] };
  } });
  const events = data?.events ?? []; const responses = data?.responses ?? []; const uid = data?.uid ?? '';
  const mine = (id: string) => responses.find(r => r.event_id === id && r.user_id === uid);
  const byDay = useMemo(() => { const m = new Map<string, Ev[]>(); for (const e of events) { const k = dayKey(new Date(e.starts_at)); m.set(k, [...(m.get(k) ?? []), e]); } return m; }, [events]);
  const start = new Date(month); start.setDate(1 - ((month.getDay() + 6) % 7));
  const cells = Array.from({ length: 42 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
  const today = dayKey(new Date());
  const upcoming = events.filter(e => new Date(e.starts_at).getTime() >= Date.now() - 86400000).slice(0, 8);
  const dayEvents = byDay.get(selected) ?? [];

  async function run(p: PromiseLike<{ error: unknown }>) { setError(''); const { error } = await p; if (error) setError('No se pudo guardar.'); await qc.invalidateQueries({ queryKey: key }); }
  const respond = (id: string, patch: Partial<Resp>) => { const cur = mine(id); return run(supabase.from('staff_event_responses').upsert({ event_id: id, user_id: uid, attending: cur?.attending ?? null, done: cur?.done ?? false, ...patch, updated_at: new Date().toISOString() })); };
  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; const f = new FormData(form); const v = (k: string) => String(f.get(k) ?? '').trim();
    if (!v('title')) return;
    await run(supabase.from('staff_events').insert({ kind: v('kind'), title: v('title'), place: v('place'), starts_at: new Date(`${selected}T${v('time') || '09:00'}`).toISOString() }));
    form.reset();
  }
  const fmtTime = (s: string) => new Date(s).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  const Item = ({ e, showDate }: { e: Ev; showDate?: boolean }) => {
    const r = mine(e.id); const people = responses.filter(x => x.event_id === e.id);
    return <article className="cal-item">
      {e.kind === 'tarea' ? <ListChecks size={18} /> : <CalendarDays size={18} />}
      <div><strong style={r?.done ? { textDecoration: 'line-through' } : undefined}>{e.title}</strong>
        <p className="coach-muted">{showDate && new Date(e.starts_at).toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' }) + ' · '}{fmtTime(e.starts_at)}{e.place && ` · ${e.place}`} · {e.kind === 'tarea' ? `${people.filter(x => x.done).length} ${t('completadas')}` : `${people.filter(x => x.attending).length} ${t('asistentes')}`}</p></div>
      {e.kind === 'tarea'
        ? <Button variant={r?.done ? 'default' : 'outline'} size="sm" onClick={() => void respond(e.id, { done: !r?.done })}><Check size={16} />{t(r?.done ? 'Realizada' : 'Marcar realizada')}</Button>
        : <><Button variant={r?.attending === true ? 'default' : 'outline'} size="sm" onClick={() => void respond(e.id, { attending: true })}><Check size={16} />{t('Asistiré')}</Button><Button variant={r?.attending === false ? 'default' : 'outline'} size="sm" onClick={() => void respond(e.id, { attending: false })}><X size={16} />{t('No asistiré')}</Button></>}
      {e.created_by === uid && <button className="coach-icon" aria-label={t('Eliminar')} onClick={() => void run(supabase.from('staff_events').delete().eq('id', e.id))}><Trash2 size={16} /></button>}
    </article>;
  };
  const dows = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(locale, { weekday: 'short' }));

  return <section className="cal">
    <div className="coach-title"><h1>{t('Calendario')}</h1></div>
    <div className="cal-head"><h2>{month.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}</h2>
      <Button variant="outline" onClick={() => { const d = new Date(); setMonth(new Date(d.getFullYear(), d.getMonth(), 1)); setSelected(dayKey(d)); }}>{t('Hoy')}</Button>
      <Button variant="ghost" size="icon" aria-label={t('Anterior')} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><ChevronLeft /></Button>
      <Button variant="ghost" size="icon" aria-label={t('Siguiente')} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><ChevronRight /></Button></div>
    <div className="cal-grid">{dows.map(d => <div key={d} className="cal-dow">{d}</div>)}
      {cells.map(d => { const k = dayKey(d); const evs = byDay.get(k) ?? []; return <button key={k} className={`cal-cell ${d.getMonth() !== month.getMonth() ? 'out' : ''} ${k === today ? 'today' : ''} ${k === selected ? 'sel' : ''} ${evs.length ? 'has' : ''}`} onClick={() => setSelected(k)}>
        <span className="cal-num">{d.getDate()}</span>
        {evs.slice(0, 3).map(e => <span key={e.id} className={`cal-chip ${e.kind} ${mine(e.id)?.done ? 'done' : ''}`}>{fmtTime(e.starts_at)} {e.title}</span>)}
        {evs.length > 3 && <span className="cal-chip">+{evs.length - 3}</span>}
      </button>; })}</div>
    <section className="coach-summary-section"><h2>{new Date(`${selected}T12:00`).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
      <form className="cal-form" onSubmit={e => void add(e)}>
        <select name="kind" defaultValue="evento" aria-label={t('Tipo')}><option value="evento">{t('Evento')}</option><option value="tarea">{t('Tarea')}</option></select>
        <input name="title" required maxLength={200} placeholder={t('Título')} aria-label={t('Título')} />
        <input name="time" type="time" defaultValue="09:00" aria-label={t('Hora')} />
        <input name="place" maxLength={200} placeholder={t('Lugar')} aria-label={t('Lugar')} />
        <Button type="submit"><Plus size={16} />{t('Añadir')}</Button>
      </form>
      {error && <p role="alert">{t(error)}</p>}
      <div className="cal-list">{dayEvents.length ? dayEvents.map(e => <Item key={e.id} e={e} />) : <p className="coach-muted">{t('No hay eventos ni tareas este día.')}</p>}</div>
    </section>
    <section className="coach-summary-section"><h2>{t('Próximos eventos y tareas')}</h2>
      <div className="cal-list">{upcoming.length ? upcoming.map(e => <Item key={e.id} e={e} showDate />) : <p className="coach-muted">{t('No hay próximos eventos.')}</p>}</div></section>
  </section>;
}
