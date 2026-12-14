import { useMemo, useState } from 'react';
import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { ChevronDown, Search, Plus, X, MoreVertical, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { FilterCombobox } from './filter-combobox';
import { ConsultantEditor } from './consultant-editor';
import { assistantConsultants } from './staff-access';
import { CreateMember } from './admin';
import { supabase } from '@/integrations/supabase/client';
import { useAccountSettings } from './account-settings';
import { useCES } from './provider';
import { directoryOptions, countryName } from './community-data';
import { matchesPerson } from './person-search';
import { usageOptions } from './coach-stats';
import { CoachClientCard } from './coach-client-card';
import { ClientActivitySummary } from './client-manage';
import { WorkoutHistory } from './workout-history';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';

type Trainer = { id: string; name: string; country?: string | null; position?: string | null; extraPositions?: string[] };
type Consult = { owner_id: string; status: string };

export function CoachConsultants() {
  const { t, settings } = useAccountSettings();
  const { role } = useCES();
  const { data } = useSuspenseQuery(directoryOptions());
  const position = role === 'admin' ? 'gerente' : data.position;
  const isManager = role === 'admin' || position === 'gerente' || position === 'administrador';
  const trainers = (data.trainers ?? []) as Trainer[];
  const myCountry = trainers.find(x => x.id === data.userId)?.country;
  const assistantTeam = assistantConsultants(trainers, myCountry, data.userId);
  const consultants = trainers.filter(x => x.position === 'consultor' && (isManager || x.country === myCountry));
  const assistants = trainers.filter(x => x.position === 'asistente');
  const consultsQ = useQuery({ queryKey: ['staff', 'consultations', 'all'], queryFn: async () => { const { data: rows, error } = await supabase.from('staff_consultations').select('owner_id,status'); if (error) throw error; return rows as Consult[]; } });
  const consults = consultsQ.data ?? [];
  const salesOf = (ids: string[]) => { const rows = consults.filter(c => ids.includes(c.owner_id)); const sales = rows.filter(r => r.status === 'venta').length; const done = rows.filter(r => r.status === 'venta' || r.status === 'no_vendido').length; return { sales, done }; };
  const [q, setQ] = useState(''); const [country, setCountry] = useState(''); const [hasClients, setHasClients] = useState(''); const [creating, setCreating] = useState(false);
  const clientCount = (id: string) => (data.members ?? []).filter(m => m.trainerId === id).length;
  const countryOptions = [...new Set(consultants.map(c => c.country).filter((c): c is string => !!c))].sort((a, b) => countryName(a, settings.language).localeCompare(countryName(b, settings.language), 'es')).map(c => ({ value: c, label: countryName(c, settings.language) }));
  const shown = consultants.filter(c => matchesPerson(q, c.name, (c as { email?: string | null }).email) && (!country || c.country === country) && (!hasClients || (hasClients === 'si' ? clientCount(c.id) > 0 : clientCount(c.id) === 0)));
  return <section className="consultants">
    <div className="coach-title"><h1>{t('Consultores')}</h1><Button onClick={() => setCreating(true)}><Plus size={18} />{t('Crear nuevo usuario')}</Button></div><CreateMember open={creating} onOpenChange={setCreating} />
    <div className="coach-filters coach-client-filters"><label className="coach-search"><Search size={18} /><input placeholder={t('Buscar por nombre o email')} value={q} onChange={e => setQ(e.target.value)} /></label>
      <FilterCombobox label={t('País')} searchLabel={t('Filtrar por país')} allLabel={t('Todos')} emptyLabel={t('Sin coincidencias')} options={countryOptions} value={country} onChange={setCountry} />
      <select value={hasClients} onChange={e => setHasClients(e.target.value)} aria-label={t('Clientes')}><option value="">{t('Clientes')}</option><option value="si">{t('Con clientes')}</option><option value="no">{t('Sin clientes')}</option></select>
      {(q || country || hasClients) && <Button variant="ghost" onClick={() => { setQ(''); setCountry(''); setHasClients(''); }}><X size={16} />{t('Limpiar')}</Button>}</div>
    {isManager && <section className="coach-summary-section"><h2>{t('Asistentes')}</h2>
      <div className="coach-client-list">{assistants.length ? assistants.map(a => { const team = trainers.filter(x => x.position === 'consultor' && x.country === a.country).map(x => x.id); const own = salesOf([a.id]); const all = salesOf([a.id, ...team]); return <article key={a.id} className="coach-client-card coach-row">
        <header className="coach-client-header"><div className="coach-person min-w-0"><span className="coach-avatar small shrink-0" aria-hidden="true">{a.name.slice(0, 1)}</span><div className="min-w-0"><h2>{a.name}</h2><p>{a.country ? countryName(a.country) : '—'} · {team.length} {t('consultores')}</p></div></div></header>
        <dl className="coach-client-metrics">
          <div><dt>{t('Ventas propias')}</dt><dd>{consultsQ.isPending ? '…' : own.sales}</dd></div>
          <div><dt>{t('Ventas del equipo')}</dt><dd>{consultsQ.isPending ? '…' : all.sales}</dd></div>
          <div><dt>{t('Conversión')}</dt><dd>{all.done ? `${Math.round(all.sales / all.done * 100)}%` : t('Sin datos')}</dd></div>
        </dl>
      </article>; }) : <p className="coach-empty">{t('Todavía no hay asistentes.')}</p>}</div>
    </section>}
    <section className="coach-summary-section"><h2>{t('Consultores')} ({shown.length})</h2>
      <div className="coach-client-list">{shown.length ? shown.map(c => <ConsultantRow key={c.id} consultant={c} sales={salesOf([c.id]).sales} canEdit={isManager || (position === 'asistente' && assistantTeam.some(p => p.id === c.id && !(p.extraPositions ?? []).some(extra => extra !== 'consultor')))} />) : <p className="coach-empty">{t('Todavía no hay consultores.')}</p>}</div>
    </section>
  </section>;
}

function ConsultantRow({ consultant, sales, canEdit }: { consultant: Trainer; sales: number; canEdit: boolean }) {
  const [editing, setEditing] = useState(false);
  const { t } = useAccountSettings();
  const { data } = useSuspenseQuery(directoryOptions());
  const usage = useQuery(usageOptions());
  const metrics = useMemo(() => new Map((usage.data?.members ?? []).map(m => [m.id, m])), [usage.data]);
  const [open, setOpen] = useState(false);
  const [historyMember, setHistoryMember] = useState<{ id: string; name: string } | null>(null);
  const clients = (data.members ?? []).filter(m => m.trainerId === consultant.id);
  return <article className="coach-client-card consultant-card">
    <button type="button" className="coach-client-header consultant-toggle coach-row" aria-expanded={open} onClick={() => setOpen(!open)}>
      <div className="coach-person min-w-0"><span className="coach-avatar small shrink-0" aria-hidden="true">{consultant.name.slice(0, 1)}</span><div className="min-w-0 text-left"><h2>{consultant.name}</h2><p>{consultant.country ? countryName(consultant.country) : '—'} · {clients.length} {t('clientes')} · {sales} {t('ventas')}</p></div></div>
      <ChevronDown size={20} className={open ? 'rotate-180' : ''} />
    </button>
    {canEdit && <div className="flex justify-end -mt-2"><DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label={`${t('Opciones')}: ${consultant.name}`}><MoreVertical size={18} /></Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem onSelect={() => setEditing(true)}><Pencil size={16} />{t('Editar datos y acceso')}</DropdownMenuItem></DropdownMenuContent></DropdownMenu></div>}
    {editing && <ConsultantEditor consultantId={consultant.id} name={consultant.name} onClose={() => setEditing(false)} />}
{open && <div className="coach-client-list">{clients.length ? clients.map(m => <CoachClientCard key={m.id} memberId={m.id} name={m.name} country={m.country ? countryName(m.country) : '—'} trainer={consultant.name} metrics={metrics.get(m.id)} loading={usage.isPending} onHistory={() => setHistoryMember({ id: m.id, name: m.name })} />) : <p className="coach-muted">{t('Este consultor todavía no tiene clientes.')}</p>}</div>}
    <Dialog open={!!historyMember} onOpenChange={o => { if (!o) setHistoryMember(null); }}><DialogContent className="workout-routine-dialog"><DialogTitle>{historyMember?.name}</DialogTitle><DialogDescription>{t('Progreso y orientación del coach')}</DialogDescription>{historyMember && <ClientActivitySummary memberId={historyMember.id} />}{historyMember && <WorkoutHistory memberId={historyMember.id} coach />}</DialogContent></Dialog>
  </article>;
}
