import { useState } from 'react';
import { directoryOptions } from './community-data';
import { queryOptions, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { CalendarIcon, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { enUS, es, fr, pt } from 'date-fns/locale';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useAccountSettings } from './account-settings';
import { countries, countryName } from './community-data';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { assistantConsultants, assistantLeads } from './staff-access';
import { matchesPerson } from './person-search';

const statuses = [['nuevo', 'Nuevo'], ['contactado', 'En contacto'], ['cita', 'Cita realizada'], ['convertido', 'Convertido'], ['perdido', 'Perdido']] as const;
const methods = ['WhatsApp', 'Llamada', 'Email', 'Instagram', 'En persona'];
const places = ['Instagram', 'Web', 'Evento presencial', 'Referido', 'Madrid'];
type Status = typeof statuses[number][0];
// RLS: owners see their own leads; staff also see leads of the team ces_sees_trainer allows.
const leadsOptions = () => queryOptions({ queryKey: ['coach', 'leads'], refetchInterval: 10000, queryFn: async () => {
  const read = (from: number) => supabase.from('staff_leads').select('id,owner_id,name,contact,country,source,status,notes,created_at,score,meeting_place,next_action,next_action_at,contact_method,last_contact_at').order('created_at', { ascending: false }).order('id').range(from, from + 499);
  const first = await read(0);
  if (first.error) throw new Error('No se pudieron cargar los leads.');
  const rows = first.data ?? [];
  let size = rows.length;
  while (size === 500) {
    const next = await read(rows.length);
    if (next.error) throw new Error('No se pudieron cargar los leads.');
    size = next.data?.length ?? 0; rows.push(...(next.data ?? []));
  }
  return rows;
} });
type Lead = Awaited<ReturnType<NonNullable<ReturnType<typeof leadsOptions>['queryFn']>>>[number];

const light = (s: number) => s >= 7 ? 'green' : s >= 4 ? 'amber' : 'red';
const toLocal = (iso: string | null) => { if (!iso) return ''; const d = new Date(iso); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
const fmt = (iso: string | null) => iso ? new Date(iso).toLocaleString('es', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—';

export function CoachLeads() {
  const { t, settings } = useAccountSettings();
  const locale = { es, en: enUS, fr, pt }[settings.language];
  const [contactDate, setContactDate] = useState<Date>();
  const [contactTime, setContactTime] = useState('');
  const [calendarOpen, setCalendarOpen] = useState(false);
  const openEditor = (lead: Lead | 'new') => {
    const local = lead === 'new' ? '' : toLocal(lead.next_action_at);
    setContactDate(local ? new Date(`${local.slice(0, 10)}T00:00:00`) : undefined);
    setContactTime(local.slice(11, 16));
    setError(''); setEditing(lead);
  };
  const client = useQueryClient();
  const { data: leads } = useSuspenseQuery(leadsOptions());
  const { data: dir } = useQuery(directoryOptions()); const me = dir?.userId;
  const isAssistant = dir?.position === 'asistente';
  const team = isAssistant ? assistantConsultants(dir?.trainers ?? [], dir?.trainers?.find(p => p.id === me)?.country, me) : (dir?.trainers ?? []).filter(x => leads.some(l => l.owner_id === x.id));
  const [owner, setOwner] = useState(''); const [section, setSection] = useState('personal');
  const visible = isAssistant ? assistantLeads(leads, me, team.map(p => p.id), section, owner) : leads;
  const ownerName = (id: string) => dir?.trainers?.find(x => x.id === id)?.name ?? '—';
  const [q, setQ] = useState(''); const [status, setStatus] = useState(''); const [editing, setEditing] = useState<Lead | 'new' | null>(null); const [error, setError] = useState('');
  const rows = visible.filter(l => matchesPerson(q, l.name, l.contact, l.meeting_place, l.notes, l.next_action) && (!status || l.status === status) && (isAssistant || !owner || l.owner_id === owner));
  const scoped = visible.filter(l => !owner || l.owner_id === owner); const pct = (k: string) => scoped.length ? Math.round(scoped.filter(l => l.status === k).length * 100 / scoped.length) : 0;
  const refresh = () => client.invalidateQueries({ queryKey: ['coach', 'leads'] });
  async function change(id: string, s: Status) { const { error: e } = await supabase.from('staff_leads').update({ status: s, updated_at: new Date().toISOString() }).eq('id', id); if (e) setError('No se pudo actualizar.'); await refresh(); }
  async function remove(id: string) { const { error: e } = await supabase.from('staff_leads').delete().eq('id', id); if (e) setError('No se pudo eliminar.'); await refresh(); }
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(''); const f = new FormData(e.currentTarget); const v = (k: string) => String(f.get(k) ?? '').trim();
    if (!!contactDate !== !!contactTime) { setError('Completa la fecha y la hora del próximo contacto.'); return; }
    const date = (k: string) => v(k) ? new Date(v(k)).toISOString() : null;
    const fields = { name: v('name'), contact: v('contact'), country: v('country') || null, source: v('source') || 'Desconocido', notes: v('notes'), score: Math.min(10, Math.max(1, Number(v('score')) || 3)), meeting_place: v('meeting_place'), next_action: v('next_action'), next_action_at: date('next_action_at'), contact_method: v('contact_method'), last_contact_at: date('last_contact_at'), updated_at: new Date().toISOString() };
    let err;
    if (editing && editing !== 'new') ({ error: err } = await supabase.from('staff_leads').update(fields).eq('id', editing.id));
    else { const { data: u } = await supabase.auth.getUser(); if (!u.user) return; ({ error: err } = await supabase.from('staff_leads').insert({ ...fields, owner_id: u.user.id })); }
    if (err) { setError('No se pudo guardar el lead.'); return; }
    setEditing(null); await refresh();
  }
  const cur = editing && editing !== 'new' ? editing : null;
  return <>
    <div className="coach-title"><h1>{t(team.some(x => x.id !== me) ? 'Leads del equipo' : 'Mis leads')}</h1><Button onClick={() => openEditor('new')}><Plus size={18} />{t('Nuevo lead')}</Button></div>
    {isAssistant && <Tabs value={section} onValueChange={value => { setSection(value); setOwner(''); }}><TabsList aria-label={t('Leads')}><TabsTrigger value="personal">{t('Leads personales')}</TabsTrigger><TabsTrigger value="team">{t('Leads de consultores')}</TabsTrigger></TabsList></Tabs>}
    <div className="lead-status-bar" role="img" aria-label={t('Estado de los leads')}>{statuses.map(([k]) => pct(k) > 0 && <i key={k} className={`lead-seg ${k}`} style={{ width: `${pct(k)}%` }} />)}</div>
    <div className="lead-status-legend">{statuses.map(([k, l]) => <span key={k}><i className={`lead-seg ${k}`} />{t(l)} {pct(k)}%</span>)}</div>
    {error && <p role="alert">{t(error)}</p>}
    <div className="coach-filters"><label className="coach-search"><Search size={18} /><input placeholder={t('Buscar')} value={q} onChange={e => setQ(e.target.value)} /></label><select aria-label={t('Estado')} value={status} onChange={e => setStatus(e.target.value)}><option value="">{t('Todos')}</option>{statuses.map(([v, l]) => <option key={v} value={v}>{t(l)}</option>)}</select>{((isAssistant && section === 'team') || (!isAssistant && team.length > 1)) && <select aria-label={t('Filtrar por consultor')} value={owner} onChange={e => setOwner(e.target.value)}><option value="">{t('Todo el equipo')}</option>{team.map(x => <option key={x.id} value={x.id}>{x.id === me ? t('Mis leads') : x.name}</option>)}</select>}</div>
    <div className="coach-table lead-table"><div className="coach-row head"><span>{t('Score')}</span><span>{t('Nombre')}</span><span>{t('Próximo contacto')}</span><span>{t('Último contacto')}</span><span>{t('Estado')}</span><span /></div>
      {rows.map(l => <div className="coach-row" key={l.id}>
        <span className="lead-score"><i className={`lead-light ${light(l.score)}`} aria-hidden="true" /><strong>{l.score}</strong><small>/10</small></span>
        <span className="coach-person"><strong>{l.name}</strong><small className="coach-muted">{[l.meeting_place, l.country ? countryName(l.country) : '', l.contact].filter(Boolean).join(' · ') || l.source}{l.owner_id !== me ? ` · ${ownerName(l.owner_id)}` : ''}</small></span>
        <span className="coach-person"><strong>{l.next_action || '—'}</strong><small className="coach-muted">{l.next_action_at ? new Date(l.next_action_at).toLocaleString(settings.language, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''}{l.contact_method ? ` · ${t(l.contact_method)}` : ''}</small></span>
        <span>{fmt(l.last_contact_at)}</span>
        <select disabled={l.owner_id !== me} aria-label={t('Estado')} value={l.status} onChange={e => void change(l.id, e.target.value as Status)}>{statuses.map(([v, s]) => <option key={v} value={v}>{t(s)}</option>)}</select>
        <span className="coach-row-actions">{l.owner_id === me && <><Button variant="ghost" size="icon" aria-label={t('Editar')} onClick={() => openEditor(l)}><Pencil size={15} /></Button><Button variant="ghost" size="icon" aria-label={t('Eliminar')} onClick={() => void remove(l.id)}><Trash2 size={15} /></Button></>}</span>
      </div>)}
      {!rows.length && <p className="coach-empty">{t('Todavía no tienes leads.')}</p>}
    </div>
    <p className="coach-muted">{rows.length} {t('resultados')}</p>
    <Dialog open={!!editing} onOpenChange={o => !o && setEditing(null)}><DialogContent className="lead-dialog"><DialogTitle>{t(cur ? 'Editar lead' : 'Nuevo lead')}</DialogTitle><DialogDescription>{t('Los leads del equipo son visibles para el personal autorizado.')}</DialogDescription>
      <form key={cur?.id ?? 'new'} className="lead-form" onSubmit={e => void save(e)}>
        <label>{t('Nombre')}<input name="name" required minLength={2} maxLength={120} defaultValue={cur?.name} /></label>
        <label>{t('Score (1-10)')}<input name="score" type="number" min={1} max={10} defaultValue={cur?.score ?? 3} /></label>
        <label>{t('Contacto')}<input name="contact" maxLength={160} placeholder={t('Teléfono o email')} defaultValue={cur?.contact} /></label>
        <label>{t('País')}<select name="country" defaultValue={cur?.country ?? ''}><option value="">—</option>{countries.map(c => <option key={c} value={c}>{countryName(c)}</option>)}</select></label>
        <label>{t('Ciudad o lugar de encuentro')}<input name="meeting_place" list="lead-places" maxLength={120} defaultValue={cur?.meeting_place} /><datalist id="lead-places">{places.map(p => <option key={p} value={p} />)}</datalist></label>
        <label>{t('Origen')}<input name="source" maxLength={60} placeholder="Instagram, referido…" defaultValue={cur?.source} /></label>
        <label className="wide">{t('Motivo del contacto')}<textarea name="next_action" rows={2} maxLength={200} defaultValue={cur?.next_action} /></label>
        <div className="grid gap-1.5 text-[13px] font-semibold"><span id="lead-contact-date-label">{t('Fecha del próximo contacto')}</span>
          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}><PopoverTrigger asChild><Button type="button" variant="outline" aria-labelledby="lead-contact-date-label" className="w-full justify-start font-normal"><CalendarIcon size={16} />{contactDate ? format(contactDate, 'PPP', { locale }) : t('Seleccionar fecha')}</Button></PopoverTrigger>
            <PopoverContent className="w-auto p-0 pointer-events-auto" align="start"><Calendar className="pointer-events-auto" mode="single" selected={contactDate} locale={locale} onSelect={d => { setContactDate(d); if (!d) setContactTime(''); setCalendarOpen(false); }} /></PopoverContent>
          </Popover>
        </div>
        <label>{t('Hora del próximo contacto')}<input name="contact_time" type="time" value={contactTime} onChange={e => setContactTime(e.target.value)} required={!!contactDate} /></label>
        <input name="next_action_at" type="hidden" value={contactDate && contactTime ? `${format(contactDate, 'yyyy-MM-dd')}T${contactTime}` : ''} />
        <label>{t('Método de contacto')}<select name="contact_method" defaultValue={cur?.contact_method ?? ''}><option value="">—</option>{methods.map(m => <option key={m} value={m}>{t(m)}</option>)}</select></label>
        <label>{t('Último contacto')}<input name="last_contact_at" type="datetime-local" defaultValue={toLocal(cur?.last_contact_at ?? null)} /></label>
        <label className="wide">{t('Notas detalladas')}<textarea name="notes" rows={6} maxLength={2000} placeholder={t('Contexto, intereses e información compartida')} defaultValue={cur?.notes} /></label>
        {error && <p className="wide" role="alert">{t(error)}</p>}
        <Button type="submit" className="wide">{t('Guardar lead')}</Button>
      </form></DialogContent></Dialog>
  </>;
}
