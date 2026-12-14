import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { CheckCircle2, Circle, MessageCircle, Search, AlertTriangle, MoreVertical, Pencil } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAccountSettings } from './account-settings';
import { countryName } from './community-data';
import { ConsultantEditor } from './consultant-editor';
import { matchesPerson } from './person-search';

export const controlTasks = [
  ['quincenal', 'Chequeo quincenal por WhatsApp a los consultores de cada país (comprensión de la app, carga de clientes nuevos y dificultades con la app y las ventas).'],
  ['altas', 'Enviar recordatorios de alta de clientes a consultores con pendientes.'],
  ['dudas', 'Resolver dudas técnicas de clientes y de consultores (creación de usuarios con PIN).'],
  ['asistentes', 'Escribir a los asistentes: cómo están con la app y si necesitan formación.'],
  ['escalar', 'Escalar a Matías incidencias graves y difundir en cada país el banco de 30 mensajes.'],
] as const;
const channels = ['WhatsApp', 'Llamada', 'Email', 'Videollamada'];

type Log = { log_date: string; tasks: Record<string, boolean>; notes: string; contacts: number; channels: string[]; countries: string[] };
type Consultant = { id: string; name: string; country: string | null; email: string | null; phone: string | null; sales: number; clients: number; activeClients: number };

const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const empty = (date: string): Log => ({ log_date: date, tasks: {}, notes: '', contacts: 0, channels: [], countries: [] });

export function ControlDesk() {
  const { t } = useAccountSettings();
  const [tab, setTab] = useState('consultants');
  const consultants = useConsultants();
  return <section className="consultants min-w-0 grid-cols-[minmax(0,1fr)]">
    <div className="coach-title"><h1>{t('Gestora de control')}</h1></div>
    <Tabs className="min-w-0" value={tab} onValueChange={setTab}>
      <DailyTasks consultantCount={consultants.data?.length} onOpenTasks={() => setTab('tasks')} />
      <TabsContent value="consultants" forceMount className="data-[state=inactive]:hidden"><ConsultantTable /></TabsContent>
    </Tabs>
  </section>;
}

function DailyTasks({ consultantCount, onOpenTasks }: { consultantCount: number | undefined; onOpenTasks: () => void }) {
  const { t } = useAccountSettings(); const client = useQueryClient();
  const [date, setDate] = useState(today());
  const logs = useQuery({ queryKey: ['control', 'logs'], queryFn: async () => { const { data, error } = await supabase.from('gestor_control_logs').select('log_date,tasks,notes,contacts,channels,countries').order('log_date', { ascending: false }).limit(60); if (error) throw error; return (data ?? []) as unknown as Log[]; } });
  const saved = logs.data?.find(l => l.log_date === date);
  const [draft, setDraft] = useState<Log>(empty(date));
  const [countryText, setCountryText] = useState('');
  const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { const d = saved ?? empty(date); setDraft(d); setCountryText(d.countries.join(', ')); }, [date, saved]);
  async function save(next: Log) {
    setBusy(true); setMsg('');
    const { data: u } = await supabase.auth.getUser();
    const { error } = await supabase.from('gestor_control_logs').upsert({ ...next, updated_by: u.user?.id, updated_at: new Date().toISOString() } as never);
    setBusy(false);
    if (error) { setMsg(t('No se pudo guardar.')); return; }
    setMsg(t('Guardado.')); await client.invalidateQueries({ queryKey: ['control', 'logs'] });
  }
  const toggle = (k: string) => { const next = { ...draft, tasks: { ...draft.tasks, [k]: !draft.tasks[k] } }; setDraft(next); void save(next); };
  const done = controlTasks.filter(([k]) => draft.tasks[k]).length;
  return <>
    <TabsList className="grid h-auto w-full grid-cols-1 gap-1 sm:grid-cols-3">
      <TabsTrigger className="min-h-10 whitespace-normal text-center" value="tasks">{t('Tareas del día')} ({done}/{controlTasks.length})</TabsTrigger>
      <TabsTrigger className="min-h-10 whitespace-normal text-center" value="history">{t('Historial')}</TabsTrigger>
      <TabsTrigger className="min-h-10 whitespace-normal text-center" value="consultants">{t('Consultores de todos los países')} ({consultantCount ?? '…'})</TabsTrigger>
    </TabsList>
    <TabsContent value="tasks" forceMount className="data-[state=inactive]:hidden"><section className="coach-summary-section">
    <label className="coach-reassign">{t('Fecha')}<input type="date" value={date} max={today()} onChange={e => setDate(e.target.value || today())} /></label>
    <div className="coach-client-list">{controlTasks.map(([k, label]) => <button key={k} type="button" className="coach-client-card coach-row" style={{ display: 'flex', gap: 12, alignItems: 'center', textAlign: 'left' }} aria-pressed={!!draft.tasks[k]} onClick={() => toggle(k)} disabled={busy}>
      {draft.tasks[k] ? <CheckCircle2 className="text-primary shrink-0" /> : <Circle className="text-muted-foreground shrink-0" />}<span>{t(label)}</span></button>)}</div>
    <form className="form-stack" onSubmit={e => { e.preventDefault(); void save({ ...draft, countries: countryText.split(',').map(s => s.trim().toUpperCase()).filter(s => /^[A-Z]{2}$/.test(s)) }); }}>
      <label>{t('Contactos realizados')}<input type="number" min={0} max={10000} value={draft.contacts} onChange={e => setDraft({ ...draft, contacts: Math.max(0, Number(e.target.value) || 0) })} /></label>
      <fieldset><legend>{t('Canales')}</legend><div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{channels.map(c => <label key={c} style={{ display: 'flex', gap: 6, alignItems: 'center' }}><input type="checkbox" checked={draft.channels.includes(c)} onChange={() => setDraft({ ...draft, channels: draft.channels.includes(c) ? draft.channels.filter(x => x !== c) : [...draft.channels, c] })} />{t(c)}</label>)}</div></fieldset>
      <label>{t('Países contactados (códigos, ej. ES, PT, AR)')}<input value={countryText} onChange={e => setCountryText(e.target.value)} placeholder="ES, PT" /></label>
      <label>{t('Notas')}<textarea rows={3} maxLength={4000} value={draft.notes} onChange={e => setDraft({ ...draft, notes: e.target.value })} /></label>
      <Button type="submit" disabled={busy}>{t('Guardar registro')}</Button>{msg && <p role="status" className="form-message">{msg}</p>}
    </form>
    </section></TabsContent>
    <TabsContent value="history" forceMount className="data-[state=inactive]:hidden"><section className="coach-summary-section">
    <div className="coach-client-list">{(logs.data ?? []).length ? (logs.data ?? []).map(l => <Button type="button" variant="ghost" key={l.log_date} className="coach-client-card coach-row h-auto flex-col items-start text-left whitespace-normal" onClick={() => { setDate(l.log_date); onOpenTasks(); }}>
      <strong>{new Date(`${l.log_date}T12:00:00`).toLocaleDateString()}</strong>
      <p className="coach-muted">{controlTasks.filter(([k]) => l.tasks?.[k]).length}/{controlTasks.length} {t('tareas')} · {l.contacts} {t('contactos')}{l.channels.length ? ` · ${l.channels.map(c => t(c)).join(', ')}` : ''}{l.countries.length ? ` · ${l.countries.map(c => countryName(c)).join(', ')}` : ''}</p>
      {l.notes && <p>{l.notes}</p>}</Button>) : <p className="coach-empty">{t('Todavía no hay registros.')}</p>}</div>
    </section></TabsContent>
  </>;
}

function useConsultants() {
  return useQuery({ queryKey: ['control', 'consultants'], refetchInterval: 20000, refetchOnWindowFocus: true, queryFn: async () => { const { data, error } = await supabase.rpc('ces_controller_consultants' as never); if (error) throw error; return (data ?? []) as unknown as Consultant[]; } });
}

function ConsultantTable() {
  const { t } = useAccountSettings();
  const q = useConsultants();
  const prev = useRef<Map<string, string>>(new Map()); const [changed, setChanged] = useState<Set<string>>(new Set());
  useEffect(() => { if (!q.data) return; const next = new Map(q.data.map(c => [c.id, `${c.sales}|${c.clients}|${c.activeClients}`])); if (prev.current.size) { const diff = new Set(q.data.filter(c => prev.current.get(c.id) !== next.get(c.id)).map(c => c.id)); if (diff.size) setChanged(diff); } prev.current = next; }, [q.data]);
  const [search, setSearch] = useState(''); const [country, setCountry] = useState(''); const [gap, setGap] = useState(false);
  const [editing, setEditing] = useState<Consultant | null>(null);
  const all = q.data ?? [];
  const countries = useMemo(() => [...new Set(all.map(c => c.country).filter((c): c is string => !!c))].sort((a, b) => countryName(a).localeCompare(countryName(b), 'es')), [all]);
  const isGap = (c: Consultant) => c.sales > 0 && c.activeClients < c.sales;
  const rows = all.filter(c => (!country || c.country === country) && (!gap || isGap(c)) && matchesPerson(search, c.name, c.email));
  const wa = (p: string | null) => p ? `https://wa.me/${p.replace(/\D/g, '')}` : null;
  return <section className="coach-summary-section w-full min-w-0">
    <h2>{t('Consultores de todos los países')} ({rows.length})</h2>
    <p className="coach-muted">{t('Se actualiza automáticamente. Clientes activos: con actividad en los últimos 30 días.')}</p>
    <label className="coach-search"><Search size={18} /><input placeholder={t('Buscar por nombre o email')} value={search} onChange={e => setSearch(e.target.value)} /></label>
    <div className="flex w-full flex-col gap-3 lg:flex-row lg:items-center">
      <select className="w-full lg:max-w-md" aria-label={t('País')} value={country} onChange={e => setCountry(e.target.value)}><option value="">{t('Todos los países')}</option>{countries.map(c => <option key={c} value={c}>{countryName(c)}</option>)}</select>
      <label className="max-w-full rounded-full border border-input bg-card px-4 py-2 text-sm" style={{ display: 'block', width: 'fit-content', height: 'auto', minHeight: 40 }}><span style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 8, width: 'max-content', maxWidth: '100%' }}><input style={{ display: 'block', position: 'static', margin: 0, width: 16, height: 16, flex: '0 0 16px' }} type="checkbox" checked={gap} onChange={e => setGap(e.target.checked)} /><span style={{ whiteSpace: 'nowrap' }}>{t('Solo ventas sin clientes activos suficientes')}</span></span></label>
    </div>
    {q.isError && <div role="status" className="coach-client-error"><span>{t('No se pudieron cargar los consultores.')}</span><Button variant="outline" onClick={() => void q.refetch()}>{t('Reintentar')}</Button></div>}
    <div className="w-full min-w-0 max-w-full" style={{ overflowX: 'auto' }}><table className="w-full min-w-[1100px] text-sm" style={{ borderCollapse: 'separate', borderSpacing: '0 6px' }}>
      <thead><tr className="text-left text-muted-foreground"><th className="p-2">{t('Nombre')}</th><th className="p-2">{t('País')}</th><th className="p-2">{t('Email')}</th><th className="p-2">{t('Teléfono')}</th><th className="p-2">{t('Ventas')}</th><th className="p-2">{t('Clientes activos')}</th><th className="p-2 text-center">{t('Interacción')}</th><th className="p-2 text-center">{t('Estado')}</th><th className="w-12 p-2" aria-label={t('Opciones')} /></tr></thead>
      <tbody>{q.isPending ? <tr><td className="p-2" colSpan={9}>{t('Cargando…')}</td></tr> : rows.length ? rows.map(c => { const link = wa(c.phone); return <tr key={c.id} className={`bg-card [&>td]:align-middle ${changed.has(c.id) ? 'ring-2 ring-primary' : ''}`}>
        <td className="p-2 font-semibold">{isGap(c) && <AlertTriangle size={14} className="inline text-destructive mr-1" aria-label={t('Ventas sin clientes activos')} />}{c.name}</td>
        <td className="p-2">{c.country ? countryName(c.country) : '—'}</td>
        <td className="p-2">{c.email ? <a href={`mailto:${c.email}`} className="underline">{c.email}</a> : '—'}</td>
        <td className="p-2">{link ? <a href={link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary"><MessageCircle size={14} />{c.phone}</a> : '—'}</td>
        <td className="p-2">{c.sales}</td>
        <td className={`p-2 ${isGap(c) ? 'text-destructive font-semibold' : ''}`}>{c.activeClients} <span className="text-muted-foreground">/ {c.clients}</span></td>
        <td className="p-2 text-center"><div className="flex justify-center"><CommLight id={c.id} name={c.name} /></div></td>
        <td className="p-2 text-center"><div className="flex justify-center min-w-[180px]"><WorkStatus id={c.id} name={c.name} /></div></td>
        <td className="p-1 text-right"><DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label={`${t('Opciones')}: ${c.name}`}><MoreVertical size={18} /></Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem onSelect={() => setEditing(c)}><Pencil size={16} />{t('Editar datos y acceso')}</DropdownMenuItem></DropdownMenuContent></DropdownMenu></td>
      </tr>; }) : <tr><td className="p-2" colSpan={9}>{t('No hay consultores con estos filtros.')}</td></tr>}</tbody>
    </table></div>
    {editing && <ConsultantEditor consultantId={editing.id} name={editing.name} onClose={() => setEditing(null)} />}
  </section>;
}

const LIGHTS = [
  { value: 'green', label: 'Responde y mantiene comunicación', color: 'hsl(142 70% 42%)' },
  { value: 'yellow', label: 'Responde a veces', color: 'hsl(45 95% 52%)' },
  { value: 'red', label: 'No responde', color: 'hsl(0 80% 55%)' },
  { value: 'none', label: 'Sin evaluar', color: 'hsl(215 15% 80%)' },
] as const;

function useCommStatus() {
  return useQuery({ queryKey: ['control', 'consultant-status'], queryFn: async () => {
    const { data, error } = await supabase.from('consultant_communication_status').select('consultant_id,status,work_status');
    if (error) throw error;
    return { light: new Map(data.map(r => [r.consultant_id, r.status])), work: new Map(data.map(r => [r.consultant_id, r.work_status])) };
  } });
}

function CommLight({ id, name }: { id: string; name: string }) {
  const { t } = useAccountSettings();
  const q = useCommStatus();
  const client = useQueryClient();
  const current = LIGHTS.find(l => l.value === (q.data?.light?.get(id) ?? 'none')) ?? LIGHTS[3];
  async function set(value: string) {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;
    const { error } = await supabase.from('consultant_communication_status').upsert({ consultant_id: id, status: value, updated_by: auth.user.id, updated_at: new Date().toISOString() });
    if (error) { toast.error(t('No se pudo guardar.')); return; }
    await client.invalidateQueries({ queryKey: ['control', 'consultant-status'] });
  }
  return <DropdownMenu><DropdownMenuTrigger asChild><button type="button" title={t(current.label)} aria-label={`${t('Interacción')}: ${name} — ${t(current.label)}`} className="inline-block h-6 w-6 rounded-full border-2 border-background shadow" style={{ background: current.color }} /></DropdownMenuTrigger>
    <DropdownMenuContent align="end">{LIGHTS.map(l => <DropdownMenuItem key={l.value} onSelect={() => void set(l.value)}><span className="inline-block h-4 w-4 rounded-full" style={{ background: l.color }} />{t(l.label)}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>;
}

const WORK = [
  { value: 'none', label: 'Sin definir' },
  { value: 'completo', label: 'Tiempo completo' },
  { value: 'medio', label: 'Medio tiempo' },
  { value: 'eventos', label: 'Para eventos puntuales' },
  { value: 'pausa', label: 'En pausa' },
  { value: 'desactivado', label: 'Desactivado' },
] as const;

function WorkStatus({ id, name }: { id: string; name: string }) {
  const { t } = useAccountSettings();
  const q = useCommStatus();
  const client = useQueryClient();
  async function set(value: string) {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;
    const { error } = await supabase.from('consultant_communication_status').upsert({ consultant_id: id, work_status: value, updated_by: auth.user.id, updated_at: new Date().toISOString() });
    if (error) { toast.error(t('No se pudo guardar.')); return; }
    await client.invalidateQueries({ queryKey: ['control', 'consultant-status'] });
  }
  return <select aria-label={`${t('Estado')}: ${name}`} className="h-9 rounded-full border border-input bg-background px-3 text-sm" value={q.data?.work?.get(id) ?? 'none'} onChange={e => void set(e.target.value)}>
    {WORK.map(w => <option key={w.value} value={w.value}>{t(w.label)}</option>)}
  </select>;
}
