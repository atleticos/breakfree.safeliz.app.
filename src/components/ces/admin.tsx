import { ClientManageDialog } from './client-manage';
import { CoverUpload, canManageCoversOptions, useRoutineCover } from './routine-covers';
import { levels as programLevels } from './routine-library';
import { allOfficialPlans } from './program-routines';
import { levelCoverImages } from './level-covers';
import { NotificationsManager } from './custom-notifications';
import { Fragment, lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Search, Plus, Trash2, Users, UserCog, Dumbbell, PencilRuler, Utensils, MessageCircle, ShoppingCart, Settings, ChevronDown, Menu, Smartphone, BarChart3, X, LifeBuoy, LayoutGrid, Target, Activity, CalendarDays, Trophy, BadgeCheck, CreditCard, ShieldCheck, UserPlus, RefreshCw, MoreVertical, KeyRound, Pencil } from 'lucide-react';
import training from '@/assets/training.webp';
import logo from '@/assets/break-free-logo.png.asset.json';
import { Button } from '@/components/ui/button';
import { useAccountSettings } from './account-settings';
import { useCES } from './provider';
import { directoryOptions, countryName } from './community-data';
import { matchesPerson } from './person-search';
import { useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { createMember } from '@/lib/members.functions';
import { setStaffWhatsapp } from '@/lib/community.functions';
import { countries } from './community-data';
import { useQuery } from '@tanstack/react-query';
import { CoachStats, positions, positionLabel, usageOptions } from './coach-stats';
import { CoachClientCard } from './coach-client-card';
import { CoachLeads } from './coach-leads';
import { CoachConsultations } from './coach-consultations';
import { CoachSummary } from './coach-summary';
import { assistantConsultants, canViewStatistics, staffViewAllowed } from './staff-access';
import { ConsultantEditor } from './consultant-editor';
import { StaffCalendar } from './staff-calendar';
import { CoachConsultants } from './coach-consultants';
import { FilterCombobox } from './filter-combobox';
import { ClientActivitySummary } from './client-manage';
import { setStaffPassword } from '@/lib/client-password.functions';
import { supabase } from '@/integrations/supabase/client';
import { StaffCountries } from './staff-countries';
import { useNavigate } from '@tanstack/react-router';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { UserRound, LogOut, Sun, Moon, BookOpen } from 'lucide-react';
import { plansOptions, assignmentsOptions, savePlan, deletePlan, assignPlan, unassignPlan, type PlanExercise, type WorkoutPlan } from './plans-data';

type View = 'stock' | 'certificacion' | 'metas' | 'coordinacion' | 'evaluaciones' | 'crear' | 'resumen' | 'estadisticas' | 'leads' | 'progreso' | 'chat' | 'calendario' | 'retos' | 'membresias' | 'pagos' | 'permisos' | 'clientes' | 'mis-clientes' | 'staff' | 'planes' | 'editor' | 'comidas' | 'comunidad' | 'webshop' | 'ajustes' | 'soporte' | 'cuenta' | 'recursos' | 'consultores' | 'asignaciones' | 'notificaciones' | 'gestor';
const groups: { label: string; items: [View, string, typeof Users][] }[] = [
  { label: '', items: [['resumen', 'Resumen', LayoutGrid], ['estadisticas', 'Estadísticas', BarChart3], ['gestor', 'Gestora de control', ShieldCheck], ['clientes', 'Clientes', Users], ['consultores', 'Consultores', UserCog], ['leads', 'Mis leads', Target], ['evaluaciones','Evaluaciones',Activity], ['metas','Metas',Target]] },
  { label: 'GESTIONAR', items: [['staff', 'Staff y permisos', UserCog], ['stock','Stock',ShoppingCart], ['certificacion','Certificación',BadgeCheck], ['coordinacion','Las siete áreas',ShieldCheck], ['calendario', 'Calendario', CalendarDays], ['recursos', 'Recursos semanales', BookOpen], ['notificaciones', 'Notificaciones', MessageCircle], ['membresias', 'Membresías', BadgeCheck], ['webshop', 'Tienda', ShoppingCart], ['pagos', 'Pagos e informes', CreditCard]] },
  { label: 'COACH', items: [['mis-clientes', 'Mis clientes', Users], ['planes', 'Rutinas', Dumbbell], ['asignaciones', 'Asignar rutinas', Dumbbell], ['editor', 'Editor de entrenamiento', PencilRuler], ['progreso', 'Progreso y alertas', Activity], ['comidas', 'Nutrición', Utensils], ['retos', 'Retos', Trophy]] },
  { label: 'INTERACCIÓN', items: [['comunidad', 'Comunidades y Chat', MessageCircle], ['soporte', 'Servicio técnico', LifeBuoy]] },
];

type Ex = PlanExercise;
type Plan = WorkoutPlan;

// Only the selected section loads its editor, media, recipes or community tools.
const StaffRoutineCatalog = lazy(() => import('./staff-routine-catalog').then(m => ({ default: m.StaffRoutineCatalog })));
const WorkoutAssignments = lazy(() => import('./workout-assignments').then(m => ({ default: m.WorkoutAssignments })));
const WorkoutPlanEditor = lazy(() => import('./workout-plan-editor').then(m => ({ default: m.WorkoutPlanEditor })));
const StaffWeekResources = lazy(() => import('./staff-week-resources').then(m => ({ default: m.StaffWeekResources })));
const StaffCommunity = lazy(() => import('./community').then(m => ({ default: m.StaffCommunity })));
const ConsultantCommunity = lazy(() => import('./community').then(m => ({ default: m.ConsultantCommunity })));
const CoachCommerce = lazy(() => import('./coach-commerce').then(m => ({ default: m.CoachCommerce })));
const RecipeFinder = lazy(() => import('./recipe-finder').then(m => ({ default: m.RecipeFinder })));
const SupportInbox = lazy(() => import('./support').then(m => ({ default: m.SupportInbox })));
const WorkoutHistory = lazy(() => import('./workout-history').then(m => ({ default: m.WorkoutHistory })));
const ControlSummary = lazy(() => import('./control-summary').then(m => ({ default: m.ControlSummary })));
const ControlDesk = lazy(() => import('./control-desk').then(m => ({ default: m.ControlDesk })));
const StockPanel = lazy(() => import('./staff-operations').then(m => ({ default: m.StockPanel })));
const CertificationPanel = lazy(() => import('./staff-operations').then(m => ({ default: m.CertificationPanel })));
const CoordinationPanel = lazy(() => import('./staff-operations').then(m => ({ default: m.CoordinationPanel })));
const StaffEvaluationReport = lazy(() => import('./staff-evaluation-report').then(m => ({ default: m.StaffEvaluationReport })));
const EvaluationAgenda = lazy(() => import('./evaluation-agenda').then(m => ({ default: m.EvaluationAgenda })));
const ClientDossier = lazy(() => import('./client-dossier').then(m => ({ default: m.ClientDossier })));
const Profile = lazy(() => import('./profile').then(m => ({ default: m.Profile })));

export function Admin() {
  const { t } = useAccountSettings();
  const { name, role } = useCES();
  const { data: myDir } = useQuery(directoryOptions());
  const myPosition = role === 'admin' ? 'gerente' : myDir?.position;
  const isController = myPosition === 'gestor_control';
  const canStats = canViewStatistics(myPosition);
  const isAssistant = myPosition === 'asistente';
  const isCoach = !canStats && !isAssistant && !isController;
  const [creatingClient, setCreatingClient] = useState(false);
  const isConsultant = myPosition === 'consultor';
  const isGerente = myPosition === 'gerente';
  const coachItems: [View, string, typeof Users][] = isConsultant ? [['mis-clientes', 'Mis clientes', Users], ['evaluaciones','Evaluaciones',Activity], ['metas','Metas',Target], ['resumen', 'Resumen', LayoutGrid], ['leads', 'Mis leads', Target], ['comunidad', 'Comunidades y Chat', MessageCircle]] : [['mis-clientes', 'Mis clientes', Users], ['evaluaciones','Evaluaciones',Activity], ['metas','Metas',Target], ['resumen', 'Resumen', LayoutGrid], ['leads', 'Mis leads', Target], ['progreso', 'Progreso y alertas', Activity], ['retos', 'Retos', Trophy], ['calendario', 'Calendario', CalendarDays], ['comunidad', 'Comunidades y Chat', MessageCircle], ...(isGerente ? [['soporte', 'Servicio técnico', LifeBuoy] as [View, string, typeof Users]] : [])];
  const controllerItems: [View, string, typeof Users][] = [['resumen', 'Resumen', LayoutGrid], ['clientes', 'Clientes', Users], ['consultores', 'Consultores', UserCog], ['gestor', 'Gestora de control', ShieldCheck], ['metas','Metas',Target], ['coordinacion','Las siete áreas',ShieldCheck], ['soporte', 'Servicio técnico', LifeBuoy]];
  const assistantGroups = [{ label: '', items: [['resumen', 'Resumen', LayoutGrid], ['clientes', 'Clientes', Users], ['consultores', 'Consultores', UserCog], ['leads', 'Leads', Target], ['progreso', 'Seguimiento', Activity], ['evaluaciones','Evaluaciones',Activity], ['metas','Metas',Target], ['stock','Stock',ShoppingCart], ['certificacion','Certificación',BadgeCheck]] as [View, string, typeof Users][] }, { label: 'GESTIONAR', items: [['calendario', 'Calendario', CalendarDays], ['staff', 'Staff y permisos', UserCog]] as [View, string, typeof Users][] }];
  const navGroups = isAssistant ? assistantGroups : isController ? [{ label: '', items: controllerItems }] : isCoach ? [{ label: '', items: [...coachItems, ['asignaciones', 'Asignar rutinas', Dumbbell] as [View, string, typeof Users]] }] : groups.filter(g => isGerente || (g.label !== 'COACH' && g.label !== 'INTERACCIÓN')).map(g => ({ ...g, items: g.items.filter(([id]) => staffViewAllowed(myPosition, id)) }));
  const managerOnly: View[] = ['recursos', 'notificaciones', 'estadisticas', 'staff', 'membresias', 'webshop', 'pagos', 'permisos', 'clientes', 'planes', 'editor', 'comidas', ...(isGerente ? [] : ['soporte' as View, 'ajustes' as View])];
  const [view, setView] = useState<View>('resumen');
  useEffect(() => { if (myPosition && !staffViewAllowed(myPosition, view)) setView('resumen'); }, [myPosition, view]);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [menu, setMenu] = useState(false);
  const [editing, setEditing] = useState<string | null>(null); const [copyPlan, setCopyPlan] = useState(false);
  const go = (v: View) => { if (!staffViewAllowed(myPosition, v)) return; if (isController && !controllerItems.some(([id]) => id === v) && v !== 'cuenta' && v !== 'chat') return; if (v === 'crear') { setCreatingClient(true); setMenu(false); return; } if (isCoach && managerOnly.includes(v)) return; setView(v); setMenu(false); };
  return <div className="coach-console">
    <CreateMember open={creatingClient} onOpenChange={setCreatingClient} />
    <header className="coach-top"><button className="coach-icon" aria-label={t('Menú')} onClick={() => setMenu(!menu)}><Menu /></button><img loading="lazy" decoding="async" className="coach-logo" src={logo.url} alt="Break Free" /><div className="coach-me-wrap"><Link to="/cliente" className="coach-me-switch" aria-label={t('Ver app del cliente')} title={t('App cliente')}><Smartphone size={18}/><RefreshCw size={12}/></Link><AccountMenu name={name} roleLabel={t(positionLabel(myPosition))} onOpen={go} /></div></header>
    <aside className={`coach-side ${menu ? 'open' : ''}`}>
      {navGroups.map(g => <div key={g.label || 'main'} className="coach-group">{g.label && <Button variant="ghost" className="coach-group-head" aria-expanded={!!open[g.label]} onClick={() => setOpen({ ...open, [g.label]: !open[g.label] })}>{t(g.label)}<ChevronDown className={open[g.label] ? 'up' : ''} size={18} /></Button>}{(!g.label || open[g.label]) && g.items.map(([id, label, Icon]) => <Button variant="ghost" key={id} className={`coach-link ${view === id ? 'active' : ''}`} aria-current={view === id ? 'page' : undefined} onClick={() => go(id)}><Icon size={20} />{t(label)}</Button>)}</div>)}
      <div className="coach-side-bottom">{isGerente && <button className={`coach-link ${view === 'ajustes' ? 'active' : ''}`} onClick={() => go('ajustes')}><Settings size={20} />{t('Ajustes del sistema')}</button>}<Link className="coach-link" to="/cliente"><Smartphone size={20} />{t('Ver app del cliente')}</Link></div>
    </aside>
    <main className="coach-main">{isCoach && managerOnly.includes(view) && <p className="coach-muted">{t('Sin acceso')}</p>}<Suspense fallback={<p className="coach-muted">{t('Cargando…')}</p>}>
      {staffViewAllowed(myPosition, view) && <>
      {view === 'resumen' && <SummarySwitch position={myPosition} global={isController || isGerente || myPosition === 'administrador' || myPosition === 'marketing' || role === 'admin'} onOpen={go} />}
      {view === 'stock' && <StockPanel/>}
      {view === 'certificacion' && <CertificationPanel/>}
      {view === 'coordinacion' && <CoordinationPanel/>}
      {view === 'metas' && <StaffEvaluationReport goals/>}
      {view === 'evaluaciones' && <EvaluationAgenda/>}
      {view === 'estadisticas' && canStats && <CoachStats />}
      {view === 'leads' && <CoachLeads />}
      {view === 'progreso' && (isAssistant ? <CoachSummary followUpOnly onOpenClients={() => go('clientes')} /> : <><p className="coach-muted">{t('Las alertas automáticas aún no están conectadas.')}</p><Clients mine={role !== 'admin'} title="Progreso y alertas" /></>)}
      {view === 'chat' && <><Title text={t('Chat')} /><StaffCommunity key="chat" initialTab="messages" /></>}
      {view === 'calendario' && <StaffCalendar />}
      {view === 'retos' && <PendingSection title="Retos" message="Todavía no hay retos del centro. Su creación y seguimiento aún no están conectados." />}
      {view === 'membresias' && <><Title text={t('Membresías')} /><p className="coach-muted">{t('Las renovaciones y vencimientos aún no están conectados. Las membresías se gestionan como productos del catálogo.')}</p><CoachCommerce /></>}
      {view === 'pagos' && <><Title text={t('Pagos e informes')} /><CoachCommerce /></>}
      {view === 'permisos' && <PermissionsView />}
      {view === 'clientes' && <Clients mine={false} />}
      {view === 'mis-clientes' && <Clients mine />}
      {view === 'asignaciones' && <WorkoutAssignments />}
      {view === 'staff' && <Staff />}
      {view === 'consultores' && !isConsultant && <CoachConsultants />}
      {view === 'planes' && <><StaffRoutineCatalog onEdit={id => { setEditing(id); setCopyPlan(false); setView('editor'); }} /><Plans onEdit={(id, copy) => { setEditing(id); setCopyPlan(copy); setView('editor'); }} onNew={() => { setEditing(null); setCopyPlan(false); setView('editor'); }} /></>}
      {view === 'editor' && <WorkoutPlanEditor key={`${editing ?? 'new'}-${copyPlan}`} id={editing} copy={copyPlan} onBack={() => setView('planes')} onSaved={() => undefined} />}
      {view === 'comidas' && <><Title text={t('Planes de comidas')} /><RecipeFinder /></>}
      {view === 'comunidad' && <ConsultantCommunity />}
      {view === 'soporte' && <SupportInbox />}
      {view === 'gestor' && (isController || isGerente) && <ControlDesk />}
      {view === 'recursos' && !isCoach && <StaffWeekResources />}
      {view === 'webshop' && <><Title text={t('Tienda y comisiones')} /><CoachCommerce /></>}
      {view === 'ajustes' && <SettingsView />}
      {view === 'notificaciones' && isGerente && <NotificationsManager />}
      </>}
      {view === 'cuenta' && <><Title text={t('Ajustes de la cuenta')} /><div className="coach-account-page"><StaffCountries /><Profile onOpenChat={() => go('chat')} /></div></>}
    </Suspense></main>
  </div>;
}
function Title({ text, action }: { text: string; action?: ReactNode }) { return <div className="coach-title"><h1>{text}</h1>{action}</div>; }

function SummarySwitch({ position, global, onOpen }: { position: string | null | undefined; global: boolean; onOpen: (view: View) => void }) {
  const { t } = useAccountSettings();
  const [mode, setMode] = useState<'personal' | 'team'>('personal');
  const team = global;
  if (position === 'asistente') return <><StaffEvaluationReport/><CoachSummary onOpenClients={() => onOpen('clientes')} /></>;
  return <><StaffEvaluationReport/>{team && <div className="coach-title-actions" role="tablist" style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
    <Button variant={mode === 'personal' ? 'default' : 'outline'} role="tab" aria-selected={mode === 'personal'} onClick={() => setMode('personal')}>{t('Resumen personal')}</Button>
    <Button variant={mode === 'team' ? 'default' : 'outline'} role="tab" aria-selected={mode === 'team'} onClick={() => setMode('team')}>{t(global ? 'Resumen global por países' : 'Resumen del país')}</Button>
  </div>}
  {!team || mode === 'personal' ? <CoachSummary personal onOpenClients={() => onOpen('mis-clientes')} /> : global ? <ControlSummary /> : <CoachSummary onOpenClients={() => onOpen('mis-clientes')} />}</>;
}
function PendingSection({ title, message }: { title: string; message: string }) {
  const { t } = useAccountSettings();
  return <><Title text={t(title)} /><p className="coach-empty" role="status">{t(message)}</p></>;
}

function Clients({ mine, title }: { mine: boolean; title?: string }) {
  const { t, settings } = useAccountSettings();
  const { data } = useSuspenseQuery(directoryOptions());
  const usage = useQuery(usageOptions());
  const metrics = useMemo(() => new Map((usage.data?.members ?? []).map(m => [m.id, m])), [usage.data]);
  const [q, setQ] = useState(''); const [coach, setCoach] = useState(''); const [country, setCountry] = useState(''); const [assigned, setAssigned] = useState(''); const [creating, setCreating] = useState(false);const [historyMember,setHistoryMember]=useState<{id:string;name:string}|null>(null);
  const trainers = data.trainers ?? [];
  const { role } = useCES(); const canManage = role === 'admin' || data.position === 'administrador' || data.position === 'gerente' || data.position === 'asistente';
  const lang = settings.language;
  const trainerOptions = useMemo(() => trainers.map(x => ({ value: x.id, label: x.name, hint: x.country ? countryName(x.country, lang) : undefined })), [trainers, lang]);
  const countryOptions = useMemo(() => { const codes = [...new Set((data.members ?? []).filter(m => !mine || m.trainerId === data.userId).map(m => m.country).filter((c): c is string => !!c))]; return codes.sort((a, b) => countryName(a, lang).localeCompare(countryName(b, lang), 'es')).map(c => ({ value: c, label: countryName(c, lang) })); }, [data.members, mine, data.userId, lang]);
  const rows = (data.members ?? []).filter(m => (!mine || m.trainerId === data.userId) && matchesPerson(q, m.name, m.email) && (!coach || m.trainerId === coach) && (!country || m.country === country) && (!assigned || (assigned === 'si' ? !!m.trainerId : !m.trainerId)));
  const trainerName = (id: string | null) => trainers.find(x => x.id === id)?.name ?? '—';
  return <>
    <Title text={t(title ?? (mine ? 'Mis clientes' : 'Clientes'))} action={<Button onClick={() => setCreating(true)}><Plus size={18} />{t('Crear nuevo usuario')}</Button>} /><CreateMember open={creating} onOpenChange={setCreating} />
    <div className="coach-filters coach-client-filters"><label className="coach-search"><Search size={18} /><input placeholder={t('Buscar por nombre o email')} value={q} onChange={e => setQ(e.target.value)} /></label>
      {!mine && <FilterCombobox label={t('Coach')} searchLabel={t('Filtrar por consultor')} allLabel={t('Todos')} emptyLabel={t('Sin coincidencias')} options={trainerOptions} value={coach} onChange={setCoach} />}
      <FilterCombobox label={t('País')} searchLabel={t('Filtrar por país')} allLabel={t('Todos')} emptyLabel={t('Sin coincidencias')} options={countryOptions} value={country} onChange={setCountry} />
      <select value={assigned} onChange={e => setAssigned(e.target.value)} aria-label={t('Asignación')}><option value="">{t('Asignación')}</option><option value="si">{t('Con coach')}</option><option value="no">{t('Sin coach')}</option></select>
      {(q || coach || country || assigned) && <Button variant="ghost" onClick={() => { setQ(''); setCoach(''); setCountry(''); setAssigned(''); }}><X size={16} />{t('Limpiar')}</Button>}</div>
    <div className="coach-client-list" aria-label={t('Clientes')}><p className="coach-muted">{t('Clientes')} ({rows.length})</p>
      {usage.isError && <div role="status" className="coach-client-error"><span>{t('No se pudieron cargar las métricas.')}</span><Button variant="outline" onClick={() => void usage.refetch()}>{t('Reintentar')}</Button></div>}
      {rows.length ? rows.map(m => <CoachClientCard key={m.id} memberId={m.id} name={m.name} country={m.country ? countryName(m.country) : '—'} trainer={trainerName(m.trainerId)} metrics={metrics.get(m.id)} loading={usage.isPending} onHistory={()=>setHistoryMember({id:m.id,name:m.name})}/>) : <p className="coach-empty">{t('Todavía no hay clientes con estos filtros.')}</p>}
    </div><Dialog open={!!historyMember} onOpenChange={open=>{if(!open)setHistoryMember(null);}}><DialogContent className="workout-routine-dialog"><DialogTitle>{historyMember?.name}</DialogTitle><DialogDescription>{t('Expediente del cliente y evaluación de estilo de vida')}</DialogDescription>{historyMember&&canManage&&<ReassignCoach memberId={historyMember.id} current={data.members?.find(m=>m.id===historyMember.id)?.trainerId??null} country={data.members?.find(m=>m.id===historyMember.id)?.country??null} trainers={trainers}/>}{historyMember&&<ClientDossier memberId={historyMember.id} name={historyMember.name}/>}</DialogContent></Dialog></>;
}
function ReassignCoach({ memberId, current, country, trainers }: { memberId: string; current: string | null; country: string | null; trainers: { id: string; name: string; country?: string | null }[] }) {
  const { t } = useAccountSettings(); const client = useQueryClient(); const [msg, setMsg] = useState('');
  async function change(id: string) { if (!id) return; setMsg(''); const { error } = await supabase.rpc('ces_assign_community', { p_member: memberId, p_country: country ?? 'ES', p_trainer: id }); if (error) { setMsg('No se pudo cambiar el consultor.'); return; } setMsg('Consultor actualizado.'); await client.invalidateQueries({ queryKey: ['community', 'directory'] }); }
  return <label className="coach-reassign">{t('Consultor asignado')}<select value={current ?? ''} onChange={e => void change(e.target.value)}><option value="">—</option>{trainers.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select>{msg && <small role="status">{t(msg)}</small>}</label>;
}
function Staff() {
  const { t } = useAccountSettings();
  const { role } = useCES();
  const client = useQueryClient();
  const { data } = useSuspenseQuery(directoryOptions());
  const [error, setError] = useState('');
  const members = data.members ?? [];
  async function setPos(id: string, position: string, country: string | null) {
    setError('');
    const { error: e } = await supabase.rpc('ces_set_position', { p_user: id, p_position: position, p_country: country } as never);
    if (e) setError(/own/.test(e.message) ? 'No puedes cambiar tu propio rol.' : /Country/.test(e.message) ? 'El asistente necesita un país.' : /duplicate|unique/i.test(e.message) ? 'Ya existe un asistente de consultores en ese país.' : 'No se pudo cambiar el rol.');
    await client.invalidateQueries({ queryKey: ['community', 'directory'] });
  }
  async function setExtras(id: string, extras: string[]) {
    setError('');
    const { error: e } = await supabase.rpc('ces_set_extra_positions', { p_user: id, p_positions: extras } as never);
    if (e) setError(/own/.test(e.message) ? 'No puedes cambiar tu propio rol.' : /Country/.test(e.message) ? 'El asistente necesita un país.' : 'No se pudo cambiar el rol.');
    await client.invalidateQueries({ queryKey: ['community', 'directory'] });
  }
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [pwdTarget, setPwdTarget] = useState<{ id: string; name: string } | null>(null);
  const [summary, setSummary] = useState<{ id: string; name: string } | null>(null);
  const [dataTarget, setDataTarget] = useState<{ id: string; name: string } | null>(null);
  const addable = role === 'admin' ? ['gerente', 'administrador', 'gestor_control', 'consultor', 'asistente', 'marketing'] : data.position === 'asistente' ? ['consultor'] : [];
  const myCountry = data.trainers?.find(x => x.id === data.userId)?.country;
  const assistantTeam = assistantConsultants(data.trainers ?? [], myCountry, data.userId);
  const canEdit = (id: string) => role === 'admin' || ((data.position === 'gerente' || data.position === 'administrador') && data.trainers?.some(x => x.id === id && x.position === 'consultor')) || (data.position === 'asistente' && assistantTeam.some(x => x.id === id && !(x.extraPositions ?? []).some(p => p !== 'consultor')));
  const [waEdit, setWaEdit] = useState<string | null>(null);
  const [fq, setFq] = useState(''); const [fc, setFc] = useState(''); const [fr, setFr] = useState(''); const [fs, setFs] = useState('');
  const usage = useQuery(usageOptions());
  const salesOf = (id: string) => { const s = (usage.data?.sales ?? []).filter(v => v.coachId === id && v.status === 'completed'); if (!s.length) return { count: 0, avg: '—' }; const cur = s[0]?.currency ?? 'EUR'; const same = s.every(v => v.currency === cur); const avg = s.reduce((a, v) => a + v.amountMinor, 0) / s.length / 100; return { count: s.length, avg: same ? new Intl.NumberFormat(undefined, { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(avg) : '—' }; };
  return <><Title text={t('Staff y permisos')} action={addable.length ? <Button onClick={() => setAdding(true)}><Plus size={18} />{t(role === 'admin' ? 'Añadir staff' : 'Añadir consultor de estilo de vida')}</Button> : undefined} />{adding && <CreateMember open={adding} onOpenChange={setAdding} staffRoles={addable} />}{error && <p role="alert">{t(error)}</p>}
    <div className="staff-filters"><input aria-label={t('Buscar por nombre o email')} placeholder={t('Buscar por nombre o email')} value={fq} onChange={e => setFq(e.target.value)} /><select aria-label={t('País')} value={fc} onChange={e => setFc(e.target.value)}><option value="">{t('Todos los países')}</option>{[...new Set((data.trainers ?? []).map(x => x.country).filter((c): c is string => !!c))].map(c => <option key={c} value={c}>{countryName(c)}</option>)}</select><select aria-label={t('Rol')} value={fr} onChange={e => setFr(e.target.value)}><option value="">{t('Todos los roles')}</option>{positions.map(p => <option key={p} value={p}>{t(positionLabel(p))}</option>)}</select><select aria-label={t('Ordenar')} value={fs} onChange={e => setFs(e.target.value)}><option value="">{t('Ordenar: nombre')}</option><option value="mas">{t('Más ventas')}</option><option value="menos">{t('Menos ventas')}</option></select></div>
    <div className="coach-client-list">{(data.trainers ?? []).filter(x => role === 'admin' || data.position === 'gerente' || data.position === 'administrador' || (data.position === 'asistente' ? assistantTeam.some(c => c.id === x.id) : x.id === data.userId)).filter(x => matchesPerson(fq, x.name, x.email) && (!fc || x.country === fc) && (!fr || x.position === fr || (x.extraPositions ?? []).includes(fr))).sort((a, b) => fs === 'mas' ? salesOf(b.id).count - salesOf(a.id).count : fs === 'menos' ? salesOf(a.id).count - salesOf(b.id).count : a.name.localeCompare(b.name)).map(x => { const st = salesOf(x.id); const waAllowed = role === 'admin' || x.id === data.userId || data.position === 'administrador' || (data.position === 'asistente' && x.country === data.trainers?.find(m => m.id === data.userId)?.country); return <article className="coach-client-card staff-row" key={x.id}>
      <header className="staff-line"><button type="button" className="staff-line-open" onClick={() => setSummary({ id: x.id, name: x.name })}><span className="coach-avatar small shrink-0" aria-hidden="true">{x.name.slice(0, 1)}</span><strong className="staff-line-name">{x.name}</strong><span className="staff-line-cell">{[x.position, ...(x.extraPositions ?? [])].map(p => t(positionLabel(p))).join(' · ')}</span><span className="staff-line-cell">{x.country ? countryName(x.country) : '—'}</span><span className="staff-line-cell">{st.count} {t('ventas')}</span><span className="staff-line-cell">{t('Promedio')} {st.avg}</span><span className="staff-line-cell">{t('Activo')} {x.lastActiveAt ? new Date(x.lastActiveAt).toLocaleDateString() : '—'}</span></button>{(canEdit(x.id) || waAllowed) && <DropdownMenu><DropdownMenuTrigger asChild><Button className="staff-row-menu" variant="ghost" size="icon" aria-label={t('Opciones')}><MoreVertical size={18} /></Button></DropdownMenuTrigger><DropdownMenuContent align="end">{canEdit(x.id) && <DropdownMenuItem onSelect={() => setDataTarget({ id: x.id, name: x.name })}><UserCog size={16} />{t('Editar datos y acceso')}</DropdownMenuItem>}{canEdit(x.id) && data.position !== 'asistente' && <DropdownMenuItem onSelect={() => setEditing(editing === x.id ? null : x.id)}><Pencil size={16} />{t('Rol y país')}</DropdownMenuItem>}{waAllowed && <DropdownMenuItem onSelect={() => setWaEdit(waEdit === x.id ? null : x.id)}><MessageCircle size={16} />{t('WhatsApp')}</DropdownMenuItem>}{canEdit(x.id) && data.position !== 'asistente' && x.id !== data.userId && <DropdownMenuItem onSelect={() => setPwdTarget({ id: x.id, name: x.name })}><KeyRound size={16} />{t('Cambiar contraseña')}</DropdownMenuItem>}</DropdownMenuContent></DropdownMenu>}</header>
      {canEdit(x.id) && data.position !== 'asistente' && editing === x.id && <div className="staff-card-edit"><select disabled={x.id === data.userId} aria-label={t('Rol')} value={x.position ?? 'consultor'} onChange={e => void setPos(x.id, e.target.value, x.country ?? null)}>{positions.map(p => <option key={p} value={p}>{t(positionLabel(p))}</option>)}</select><select aria-label={t('País')} value={x.country ?? ''} onChange={e => void setPos(x.id, x.position ?? 'consultor', e.target.value || null)}><option value="">—</option>{countries.map(c => <option key={c} value={c}>{countryName(c)}</option>)}</select><fieldset className="staff-extra-roles" disabled={x.id === data.userId}><legend>{t('Roles adicionales')}</legend>{positions.filter(p => p !== (x.position ?? 'consultor')).map(p => { const on = (x.extraPositions ?? []).includes(p); return <label key={p}><input type="checkbox" checked={on} onChange={() => void setExtras(x.id, on ? (x.extraPositions ?? []).filter(v => v !== p) : [...(x.extraPositions ?? []), p])} />{t(positionLabel(p))}</label>; })}</fieldset></div>}
      {waEdit === x.id && <WhatsAppField userId={x.id} value={x.whatsapp ?? ''} allowed={waAllowed} />}
    </article>; })}</div><p className="coach-muted">{t('Cada consultor ve solo sus clientes; el asistente de consultores ve los clientes y ventas de los consultores de su país; el gerente ve todo.')}</p>
    <Dialog open={!!pwdTarget} onOpenChange={open => { if (!open) setPwdTarget(null); }}><DialogContent className="workout-routine-dialog"><DialogTitle>{pwdTarget?.name}</DialogTitle><DialogDescription>{t('Cambiar contraseña')}</DialogDescription>{pwdTarget && <StaffPasswordReset memberId={pwdTarget.id} />}</DialogContent></Dialog>
    {dataTarget && (data.trainers?.find(x => x.id === dataTarget.id)?.position === 'consultor' ? <ConsultantEditor consultantId={dataTarget.id} name={dataTarget.name} onClose={() => setDataTarget(null)} /> : <ClientManageDialog memberId={dataTarget.id} name={dataTarget.name} mode="edit" onClose={() => setDataTarget(null)} />)}
    <Dialog open={!!summary} onOpenChange={open => { if (!open) setSummary(null); }}><DialogContent className="workout-routine-dialog staff-summary-dialog"><DialogTitle>{summary?.name}</DialogTitle><DialogDescription>{t('Resumen')}</DialogDescription>{summary && <CoachConsultations ownerId={summary.id} readOnly={summary.id !== data.userId} />}</DialogContent></Dialog></>;
}
function WhatsAppField({ userId, value, allowed }: { userId: string; value: string; allowed: boolean }) {
  const { t } = useAccountSettings(); const save = useServerFn(setStaffWhatsapp); const client = useQueryClient();
  const [edit, setEdit] = useState(false); const [phone, setPhone] = useState(value); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  if (!edit) return <div className="staff-whatsapp"><MessageCircle size={15} /><span>{value || t('WhatsApp sin cargar')}</span>{allowed && <Button size="sm" variant="ghost" onClick={() => { setPhone(value); setEdit(true); }}><Pencil size={14} />{t(value ? 'Editar' : 'Añadir')}</Button>}</div>;
  return <form className="staff-whatsapp" onSubmit={async e => { e.preventDefault(); setBusy(true); setMsg(''); try { await save({ data: { userId, phone } }); await client.invalidateQueries({ queryKey: ['community', 'directory'] }); setEdit(false); } catch (err) { setMsg(t(err instanceof Error ? err.message : 'No se pudo guardar el WhatsApp.')); } finally { setBusy(false); } }}><input aria-label={t('WhatsApp')} type="tel" required value={phone} onChange={e => setPhone(e.target.value)} placeholder="+34 600 000 000" /><Button size="sm" type="submit" disabled={busy}>{t('Guardar')}</Button><Button size="sm" type="button" variant="ghost" onClick={() => setEdit(false)}>{t('Cancelar')}</Button>{msg && <small role="alert">{msg}</small>}</form>;
}
function StaffPasswordReset({ memberId }: { memberId: string }) {
  const { t } = useAccountSettings();
  const change = useServerFn(setStaffPassword);
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  return <form className="form-stack" onSubmit={async e => { e.preventDefault(); setBusy(true); setMessage(''); try { await change({ data: { memberId, password } }); setPassword(''); setMessage(t('Contraseña actualizada.')); } catch (err) { setMessage(t(err instanceof Error ? err.message : 'No se pudo cambiar la contraseña.')); } finally { setBusy(false); } }}>
    <label>{t('Nueva contraseña')}<input type="text" minLength={6} required value={password} onChange={e => setPassword(e.target.value)} autoComplete="off" /></label>
    <Button type="submit" variant="outline" disabled={busy || password.length < 6}><KeyRound size={16} />{t('Cambiar contraseña')}</Button>
    {message && <p role="status" className="form-message">{message}</p>}
  </form>;
}
function Plans({ onEdit, onNew }: { onEdit: (id: string, copy: boolean) => void; onNew: () => void }) {
  const { t } = useAccountSettings();
  const client = useQueryClient();
  const { data: rows } = useSuspenseQuery(plansOptions());
  const { data: assigns } = useSuspenseQuery(assignmentsOptions());
  const all = [...allOfficialPlans().filter(o => !rows.some(r => r.replaces === o.id)), ...rows];
  const [editChoice, setEditChoice] = useState<string | null>(null); const [editMode, setEditMode] = useState('edit'); const [daysFilter, setDaysFilter] = useState(''); const [q, setQ] = useState(''); const [goal, setGoal] = useState(''); const [level, setLevel] = useState(''); const [error, setError] = useState('');
  const plans = all; const list = plans.filter(p => p.title.toLowerCase().includes(q.toLowerCase()) && (!goal || p.goal === goal) && (!level || p.level === level) && (!daysFilter || p.days === Number(daysFilter)));
  async function remove(id: string) { setError(''); try { await deletePlan(id); await client.invalidateQueries({ queryKey: ['coach'] }); } catch (e) { setError((e as Error).message); } }
  return <><Title text={t('Planes de entrenamiento')} action={<Button onClick={onNew}><Plus size={18} />{t('Nuevo plan')}</Button>} />{error && <p role="alert">{t(error)}</p>}
    <LevelCovers />
    <div className="coach-plans"><aside className="coach-card coach-plan-filters"><input placeholder={t('Buscar plan')} value={q} onChange={e => setQ(e.target.value)} /><label>{t('Objetivo')}<select value={goal} onChange={e => setGoal(e.target.value)}><option value="">{t('Todos')}</option>{goals.map(g => <option key={g} value={g}>{t(g)}</option>)}</select></label><label>{t('Nivel')}<select value={level} onChange={e => setLevel(e.target.value)}><option value="">{t('Todos')}</option>{levels.map(g => <option key={g} value={g}>{t(g)}</option>)}</select></label><label>{t('Días por semana')}<select value={daysFilter} onChange={e => setDaysFilter(e.target.value)}><option value="">{t('Todos')}</option>{Array.from({ length: 7 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select></label></aside>
      <div className="coach-plan-list">{list.map(p => <article className="coach-card coach-plan" key={p.id}><PlanCover level={p.level} /><div><h2>{p.title}</h2><p>{p.description || t('Sin descripción')}</p><small>{p.days} {t('días por semana')} · {p.exercises.length} {t('ejercicios')} · {t(p.level)}{p.programWeek ? ` · ${t('Visible en Entrenamiento')} · ${t('Semana')} ${p.programWeek}` : ''}{p.id.startsWith('bf-') ? ` · ${t('Original')}` : p.replaces ? ` · ${t('Editada')}` : ''}</small></div><div className="coach-plan-actions"><Button variant="outline" onClick={() => { setEditChoice(p.id); setEditMode('edit'); }}><PencilRuler size={16} />{t('Editar')}</Button>{!p.id.startsWith('bf-') && <Button variant="ghost" size="icon" aria-label={t(p.replaces ? 'Restaurar original' : 'Eliminar')} title={t(p.replaces ? 'Restaurar original' : 'Eliminar')} onClick={() => void remove(p.id)}><Trash2 size={16} /></Button>}</div></article>)}{!list.length && <p className="coach-empty">{plans.length ? t('No hay planes con estos filtros.') : t('Todavía no hay planes. Crea el primero.')}</p>}</div></div><Dialog open={!!editChoice} onOpenChange={open => { if (!open) setEditChoice(null); }}><DialogContent aria-describedby={undefined}><DialogTitle>{t('¿Qué deseas hacer?')}</DialogTitle><div className="coach-edit-choice">{[['edit', 'Editar este plan de entrenamiento'], ['copy', 'Editar y guardar como nuevo'], ['apply', 'Editar y aplicar cambios a los clientes asignados']].map(([value, label]) => <label key={value}><input type="radio" name="edit-plan" value={value} checked={editMode === value} onChange={() => setEditMode(value ?? 'edit')}/>{t(label ?? '')}</label>)}</div><p className="coach-muted">{t('Los clientes asignados reciben los cambios del plan guardado; una copia conserva el original.')}</p><div className="coach-info-footer"><Button variant="outline" onClick={() => setEditChoice(null)}>{t('Cancelar')}</Button><Button onClick={() => { if (!editChoice) return; onEdit(editChoice, editMode === 'copy'); setEditChoice(null); }}>{t('Continuar')}</Button></div></DialogContent></Dialog></>;
}
/** Every plan shows its level's cover so all ten weeks of a level share one image. */
function PlanCover({ level }: { level: string }) {
  const id = level.toLowerCase(); const src = useRoutineCover(`level:${id}`, levelCoverImages[id] ?? training);
  return <div className="coach-plan-cover-wrap"><img loading="lazy" decoding="async" className="coach-plan-cover" src={src} alt="" /></div>;
}
function LevelCover({ id, label, img }: { id: string; label: string; img: string }) {
  const { t } = useAccountSettings(); const src = useRoutineCover(`level:${id}`, img);
  return <article className="coach-level-cover"><img loading="lazy" decoding="async" src={src} alt="" /><strong>{t(label)}</strong><CoverUpload coverKey={`level:${id}`} /></article>;
}
/** Managers edit the covers of the daily program routines (one per level). */
function LevelCovers() {
  const { t } = useAccountSettings(); const { data: can } = useQuery(canManageCoversOptions());
  if (!can) return null;
  return <div className="coach-card coach-level-covers"><h2>{t('Portadas del entrenamiento del día')}</h2><div>{programLevels.map(l => <LevelCover key={l.id} id={l.id} label={l.label} img={levelCoverImages[l.id] ?? training} />)}</div></div>;
}
const goals = ['Salud', 'Tonificar', 'Bienestar', 'Fuerza', 'Pérdida de grasa'];
const levels = ['Inicial', 'Principiante', 'Intermedio', 'Avanzado', 'Todos'];
function SettingsView() {
  const { t } = useAccountSettings();
  return <><Title text={t('Ajustes del sistema')} /><div className="coach-card coach-settings"><h2>{t('Información del negocio')}</h2>{[['Nombre de la empresa', 'Editorial Safeliz SL'], ['Dirección', 'Pradillo 6, Polígono Industrial La Mina'], ['Código postal', '28770'], ['Ciudad', 'Colmenar Viejo, Madrid'], ['País', 'España'], ['Teléfono', '+34610019941'], ['Email', 'atleticos.habitos@gmail.com'], ['Zona horaria', 'Europe/Madrid'], ['Idioma principal', 'Español'], ['Idiomas secundarios', 'English, Français, Português']].map(([l, v]) => <label key={l}>{t(l)}<input defaultValue={v} readOnly /></label>)}<div className="coach-row-actions"><BarChart3 size={16} /><span className="coach-muted">{t('Para cambiar estos datos, contacta con Servicio técnico.')}</span></div></div></>;
}

function PermissionsView() {
  const { t } = useAccountSettings();
  const [open, setOpen] = useState(false);
  return <><Title text={t('Permisos')} /><div className="coach-card"><h2>{t('Crear usuario con rol')}</h2><p className="coach-muted">{t('Define email, contraseña y rol: gerente, consultor, asistente, gestor de control, marketing o cliente.')}</p><Button onClick={() => setOpen(true)}>{t('Crear usuario')}</Button></div><Staff /><CreateMember open={open} onOpenChange={setOpen} /></>;
}

export function CreateMember({ open, onOpenChange, staffRoles }: { open: boolean; onOpenChange: (o: boolean) => void; staffRoles?: string[] }) {
  const { t } = useAccountSettings();
  const { role } = useCES();
  const dir = useQuery({ ...directoryOptions(), enabled: open && !staffRoles });
  const canAssign = role === 'admin' || ['gerente', 'administrador', 'asistente'].includes(dir.data?.position ?? '');
  const assignable = (dir.data?.trainers ?? []).filter(x => x.position !== 'marketing' && x.position !== 'gestor_control');
  const [newRole, setNewRole] = useState(staffRoles?.[0] ?? 'cliente');
  const create = useServerFn(createMember);
  const client = useQueryClient();
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError('');
    const f = new FormData(e.currentTarget); const v = (k: string) => String(f.get(k) ?? '').trim();
    try { await create({ data: { email: v('email'), password: v('password'), name: v('name'), phone: v('phone'), address: v('address'), country: v('country'), role: v('role') as 'cliente', trainerId: v('trainer') || undefined } }); await client.invalidateQueries({ queryKey: ['community', 'directory'] }); onOpenChange(false); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'No se pudo crear el usuario.'); } finally { setBusy(false); }
  }
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent><DialogTitle>{t('Crear nuevo usuario')}</DialogTitle><DialogDescription>{t('El usuario podrá entrar con este email y contraseña.')}</DialogDescription>
    <form className="form-stack coach-create" onSubmit={e => void submit(e)}>
      <label>{t('Nombre y apellido')}<input name="name" required minLength={2} maxLength={100} autoComplete="name" /></label>
      <label>{t('Email')}<input name="email" type="email" required maxLength={255} autoComplete="off" /></label>
      <label>{t('Contraseña (puede ser numérica)')}<input name="password" required minLength={6} maxLength={72} inputMode="numeric" autoComplete="new-password" /></label>
      <label>{t(staffRoles ? 'WhatsApp (obligatorio)' : 'Teléfono / WhatsApp (obligatorio para staff)')}<input name="phone" type="tel" required={!!staffRoles} maxLength={30} pattern="[0-9+()\s-]*" placeholder="+34 600 000 000" /></label>
      <label>{t('Dirección')}<input name="address" maxLength={200} /></label>
      <label>{t('País')}<select name="country" required defaultValue="ES">{countries.map(c => <option key={c} value={c}>{countryName(c)}</option>)}</select></label>
      <label>{t('Rol')}<select name="role" value={newRole} onChange={e => setNewRole(e.target.value)}>{staffRoles ? staffRoles.map(p => <option key={p} value={p}>{t(positionLabel(p))}</option>) : <><option value="cliente">{t('Cliente')}</option>{role === 'admin' && positions.map(p => <option key={p} value={p}>{t(positionLabel(p))}</option>)}</>}</select></label>
      {newRole === 'cliente' && canAssign && <label>{t('Consultor asignado')}<select name="trainer" defaultValue=""><option value="">{t('Yo mismo')}</option>{assignable.filter(x => x.id !== dir.data?.userId).map(x => <option key={x.id} value={x.id}>{x.name}{x.country ? ` · ${countryName(x.country)}` : ''}</option>)}</select></label>}
      {error && <p role="alert">{t(error)}</p>}
      <Button type="submit" disabled={busy}>{t(busy ? 'Creando…' : 'Crear usuario')}</Button>
    </form></DialogContent></Dialog>;
}

function AccountMenu({ name, roleLabel, onOpen }: { name: string; roleLabel: string; onOpen: (v: View) => void }) {
  const { t, avatar, settings, saveSettings, ready } = useAccountSettings();
  const { user } = useCES();
  const navigate = useNavigate(); const queryClient = useQueryClient();
  const pic = (big?: boolean) => avatar ? <img loading="lazy" decoding="async" className={`coach-avatar${big ? ' big' : ''}`} src={avatar} alt="" /> : <span className={`coach-avatar${big ? ' big' : ''}`}>{name.slice(0, 1)}</span>;
  const [busy, setBusy] = useState(false);
  async function pick(theme: 'light' | 'dark') { if (theme === settings.theme || busy) return; setBusy(true); try { await saveSettings({ theme }); } catch { /* el tema queda como estaba */ } finally { setBusy(false); } }
  async function logout() { await queryClient.cancelQueries(); queryClient.clear(); await supabase.auth.signOut(); void navigate({ to: '/auth', replace: true }); }
  return <DropdownMenu><DropdownMenuTrigger asChild><button className="coach-me" aria-label={t('Menú de la cuenta')}>{pic()}<div><strong>{name}</strong><small>{roleLabel}</small></div><ChevronDown size={16} /></button></DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="coach-account-menu">
      <div className="coach-account-head">{pic(true)}<div><strong>{name}</strong><small>{roleLabel}</small>{user?.email && <small>{user.email}</small>}<button type="button" onClick={() => onOpen('cuenta')}>{t('Mi perfil')}</button></div></div>
      <DropdownMenuSeparator />
      <DropdownMenuItem onSelect={() => void navigate({ to: '/cliente' })}><UserRound size={18} />{t('Cambiar a cuenta personal')}</DropdownMenuItem>
      <DropdownMenuSeparator />
      <div className="coach-menu-theme" role="group" aria-label={t('Pantalla')} onPointerDown={event => event.stopPropagation()}>
        <span>{t('Pantalla')}</span>
        <div className="coach-menu-theme-buttons">
          <Button size="sm" variant={settings.theme === 'light' ? 'default' : 'outline'} aria-pressed={settings.theme === 'light'} disabled={!ready || busy} onClick={() => void pick('light')}><Sun size={15} />{t('Blanco')}</Button>
          <Button size="sm" variant={settings.theme === 'dark' ? 'default' : 'outline'} aria-pressed={settings.theme === 'dark'} disabled={!ready || busy} onClick={() => void pick('dark')}><Moon size={15} />{t('Oscuro')}</Button>
        </div>
      </div>
      <DropdownMenuItem onSelect={() => onOpen('cuenta')}><Settings size={18} />{t('Ajustes de la cuenta')}</DropdownMenuItem>
      <DropdownMenuItem onSelect={() => void logout()}><LogOut size={18} />{t('Cerrar sesión')}</DropdownMenuItem>
    </DropdownMenuContent></DropdownMenu>;
}
