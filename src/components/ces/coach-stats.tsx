import { useMemo, useState } from 'react';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { Download, FileText, AlertTriangle, ChevronDown } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useAccountSettings } from './account-settings';
import { directoryOptions, countryName } from './community-data';

export type UsageMember = { id: string; name: string; country: string | null; trainerId: string | null; joinedAt: string; lastActiveAt: string | null; lastSignInAt: string | null; sex: string | null; birthDate: string | null; daysCompleted: number; workouts: number; week: number | null; posts: number; messages: number; purchases: number };
type Sale = { coachId: string | null; amountMinor: number; currency: string; commissionMinor: number | null; status: string; createdAt: string; kind: string };
export const usageOptions = () => queryOptions({ queryKey: ['coach', 'usage'], staleTime: 10000, refetchInterval: 10000, queryFn: async () => {
  const { data, error } = await supabase.rpc('ces_usage_metrics');
  if (error) throw new Error('No se pudieron cargar las estadísticas.');
  const d = data as { members: UsageMember[]; sales: Sale[]; scopeCountry?: string | null };
  return { members: d.members ?? [], sales: d.sales ?? [], scopeCountry: d.scopeCountry ?? null };
} });

const DAY = 86400000;
export type Category = 'Nuevo' | 'Activo' | 'En riesgo' | 'Inactivo';
export function categorize(m: UsageMember, now = Date.now()): Category {
  const last = new Date(m.lastActiveAt ?? m.lastSignInAt ?? m.joinedAt).getTime();
  const idle = (now - last) / DAY;
  if ((now - new Date(m.joinedAt).getTime()) / DAY <= 14 && idle <= 7) return 'Nuevo';
  if (idle <= 7) return 'Activo';
  if (idle <= 21) return 'En riesgo';
  return 'Inactivo';
}
export function alertsFor(m: UsageMember, now = Date.now()): string[] {
  const c = categorize(m, now); const out: string[] = [];
  if (c === 'Inactivo') out.push('Sin actividad hace más de 3 semanas');
  else if (c === 'En riesgo') out.push('Actividad baja: más de 7 días sin usar la app');
  if (c !== 'Activo' && c !== 'Nuevo' && m.daysCompleted >= 5) out.push('Cambio importante: era constante y dejó de entrar');
  if (!m.trainerId) out.push('Sin consultor asignado');
  return out;
}
const age = (b: string | null) => { if (!b) return null; const y = (Date.now() - new Date(b).getTime()) / (365.25 * DAY); return Number.isFinite(y) ? Math.floor(y) : null; };
const money = (minor: number, cur: string) => new Intl.NumberFormat('es', { style: 'currency', currency: cur || 'EUR' }).format(minor / 100);

type Tab = 'resumen' | 'clientes' | 'ventas' | 'finanzas' | 'staff' | 'interaccion';
const tabs: [Tab, string, string[]][] = [
  ['resumen', 'Resumen', ['Resumen del negocio', 'Resumen de coaching']],
  ['clientes', 'Clientes y membresías', ['Clientes', 'Categorías', 'Demografía', 'Mapa de clientes']],
  ['ventas', 'Ventas y retención', ['Ventas de productos', 'Retención y bajas']],
  ['finanzas', 'Finanzas', ['Ingresos', 'Comisiones']],
  ['staff', 'Staff', ['Rendimiento del staff']],
  ['interaccion', 'Interacción', ['Uso de la app', 'Alertas']],
];

function download(name: string, rows: (string | number)[][]) {
  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url);
}
function printPdf(title: string, sections: [string, (string | number)[][]][]) {
  const w = window.open('', '_blank'); if (!w) return;
  const esc = (s: string | number) => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]!));
  w.document.write(`<html><head><title>${esc(title)}</title><style>body{font-family:sans-serif;padding:24px}table{border-collapse:collapse;width:100%;margin-bottom:24px;font-size:12px}td,th{border:1px solid #ccc;padding:4px 6px;text-align:left}th{background:#e6f6f5}</style></head><body><h1>${esc(title)}</h1>${sections.map(([h, rows]) => `<h2>${esc(h)}</h2><table>${rows.map((r, i) => `<tr>${r.map(v => i ? `<td>${esc(v)}</td>` : `<th>${esc(v)}</th>`).join('')}</tr>`).join('')}</table>`).join('')}</body></html>`);
  w.document.close(); w.focus(); w.print();
}

export function CoachStats() {
  const { t } = useAccountSettings();
  const { data } = useSuspenseQuery(usageOptions());
  const { data: dir } = useSuspenseQuery(directoryOptions());
  const [tab, setTab] = useState<Tab>('resumen'); const [menu, setMenu] = useState<Tab | null>(null); const [sub, setSub] = useState('');
  const [country, setCountry] = useState('');
  const trainers = dir.trainers ?? [];
  const tName = (id: string | null) => trainers.find(x => x.id === id)?.name ?? '—';
  const all = data.members;
  const countriesIn = [...new Set(all.map(m => m.country).filter(Boolean) as string[])];
  const members = all.filter(m => !country || m.country === country);
  const sales = data.sales.filter(s => s.status === 'completed');
  const cat = useMemo(() => members.map(m => ({ m, c: categorize(m), alerts: alertsFor(m) })), [members]);
  const counts = (['Nuevo', 'Activo', 'En riesgo', 'Inactivo'] as Category[]).map(c => [c, cat.filter(x => x.c === c).length] as const);
  const byCountry = countriesIn.map(c => { const ms = all.filter(m => m.country === c); return { country: countryName(c), clientes: ms.length, activos: ms.filter(m => ['Activo', 'Nuevo'].includes(categorize(m))).length, entrenos: ms.reduce((s, m) => s + m.workouts, 0) }; });
  const revenue = sales.reduce((s, x) => s + x.amountMinor, 0); const commission = sales.reduce((s, x) => s + (x.commissionMinor ?? 0), 0); const cur = sales[0]?.currency ?? 'EUR';
  const alerts = cat.filter(x => x.alerts.length);
  const memberRows: (string | number)[][] = [['Cliente', 'País', 'Consultor', 'Categoría', 'Última actividad', 'Días completados', 'Entrenamientos', 'Semana', 'Publicaciones', 'Mensajes', 'Compras'], ...cat.map(({ m, c }) => [m.name, m.country ? countryName(m.country) : '—', tName(m.trainerId), c, m.lastActiveAt ? new Date(m.lastActiveAt).toLocaleDateString('es') : '—', m.daysCompleted, m.workouts, m.week ?? 1, m.posts, m.messages, m.purchases])];
  const salesRows: (string | number)[][] = [['Fecha', 'Consultor', 'Tipo', 'Importe', 'Comisión'], ...sales.map(s => [new Date(s.createdAt).toLocaleDateString('es'), tName(s.coachId), s.kind, money(s.amountMinor, s.currency), s.commissionMinor == null ? 'Pendiente' : money(s.commissionMinor, s.currency)])];
  const catRows: (string | number)[][] = [['Categoría', 'Clientes'], ...counts.map(([c, n]) => [c, n])];
  const suffix = country || 'todos';
  const Kpi = ({ label, value }: { label: string; value: string | number }) => <article className="coach-card coach-kpi"><span className="coach-muted">{t(label)}</span><strong>{value}</strong></article>;
  const table = (rows: (string | number)[][]) => <div className="coach-table coach-stats-table"><div className="coach-row head">{(rows[0] ?? []).map(h => <span key={h}>{t(String(h))}</span>)}</div>{rows.slice(1).map((r, i) => <div className="coach-row" key={i}>{r.map((v, j) => <span key={j}>{typeof v === 'string' ? t(v) : v}</span>)}</div>)}{rows.length < 2 && <p className="coach-empty">{t('Todavía no hay datos.')}</p>}</div>;
  const usage = <><div className="coach-summary-grid"><Kpi label="Clientes" value={members.length} /><Kpi label="Activos (7 días)" value={cat.filter(x => x.c === 'Activo' || x.c === 'Nuevo').length} /><Kpi label="Entrenamientos registrados" value={members.reduce((s, m) => s + m.workouts, 0)} /><Kpi label="Días completados" value={members.reduce((s, m) => s + m.daysCompleted, 0)} /></div>
    <section className="coach-card"><h2>{t('Comparativa por país')}</h2><div style={{ height: 260 }}><ResponsiveContainer><BarChart data={byCountry}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="country" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="clientes" name={t('Clientes')} fill="var(--primary)" radius={[6, 6, 0, 0]} /><Bar dataKey="activos" name={t('Activos')} fill="var(--accent)" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div></section></>;
  let body;
  if (tab === 'resumen') body = sub === 'Resumen de coaching' ? table([['Consultor', 'Clientes', 'Activos', 'Entrenamientos'], ...trainers.map(x => { const ms = members.filter(m => m.trainerId === x.id); return [x.name, ms.length, ms.filter(m => categorize(m) !== 'Inactivo' && categorize(m) !== 'En riesgo').length, ms.reduce((s, m) => s + m.workouts, 0)]; })]) : <><div className="coach-summary-grid"><Kpi label="Clientes" value={members.length} /><Kpi label="Ingresos" value={money(revenue, cur)} /><Kpi label="Comisiones" value={money(commission, cur)} /><Kpi label="Alertas" value={alerts.length} /></div>{usage}</>;
  else if (tab === 'clientes') body = sub === 'Categorías' ? <><div className="coach-summary-grid">{counts.map(([c, n]) => <Kpi key={c} label={c} value={n} />)}</div>{table(memberRows)}</> : sub === 'Demografía' ? table([['Grupo', 'Clientes'], ...['Mujer', 'Hombre'].map(s => [s, members.filter(m => (m.sex ?? '').toLowerCase().startsWith((s[0] ?? "").toLowerCase())).length]), ['Sin dato de sexo', members.filter(m => !m.sex).length], ['Menos de 30', members.filter(m => (age(m.birthDate) ?? 99) < 30).length], ['30–49', members.filter(m => { const a = age(m.birthDate); return a != null && a >= 30 && a < 50; }).length], ['50 o más', members.filter(m => (age(m.birthDate) ?? 0) >= 50).length]]) : sub === 'Mapa de clientes' ? table([['País', 'Clientes', 'Activos', 'Entrenamientos'], ...byCountry.map(r => [r.country, r.clientes, r.activos, r.entrenos])]) : table(memberRows);
  else if (tab === 'ventas') body = sub === 'Retención y bajas' ? table(catRows) : table(salesRows);
  else if (tab === 'finanzas') body = <><div className="coach-summary-grid"><Kpi label="Ingresos" value={money(revenue, cur)} /><Kpi label="Comisiones" value={money(commission, cur)} /><Kpi label="Ventas completadas" value={sales.length} /></div>{table(salesRows)}</>;
  else if (tab === 'staff') body = table([['Consultor', 'Rol', 'País', 'Clientes', 'Ventas', 'Comisión'], ...trainers.map(x => { const s = sales.filter(v => v.coachId === x.id); return [x.name, positionLabel(x.position), x.country ? countryName(x.country) : '—', members.filter(m => m.trainerId === x.id).length, s.length, money(s.reduce((a, v) => a + (v.commissionMinor ?? 0), 0), cur)]; })]);
  else if (tab === 'interaccion') body = sub === 'Alertas' ? <AlertList items={alerts} tName={tName} /> : <div className="coach-interaction">{usage}<section className="coach-card coach-interaction-table"><h2>{t('Detalle por cliente')}</h2>{table(memberRows)}</section></div>;
  else body = <p className="coach-empty" role="status">{t('Esta sección aún no está conectada.')}</p>;

  return <>
    <div className="coach-title"><h1>{t('Estadísticas')}</h1><div className="coach-row-actions">
      {data.scopeCountry ? <span className="coach-pill">{t('País')}: {countryName(data.scopeCountry)}</span> : <select aria-label={t('País')} value={country} onChange={e => setCountry(e.target.value)}><option value="">{t('Todos los países')}</option>{countriesIn.map(c => <option key={c} value={c}>{countryName(c)}</option>)}</select>}
      <Button variant="outline" onClick={() => { download(`uso-${suffix}.csv`, memberRows); download(`ventas-${suffix}.csv`, salesRows); download(`categorias-${suffix}.csv`, catRows); }}><Download size={16} />CSV</Button>
      <Button variant="outline" onClick={() => printPdf(`Estadísticas Break Free · ${country ? countryName(country) : 'Todos los países'}`, [['Uso de la app', memberRows], ['Ventas', salesRows], ['Categorías de clientes', catRows]])}><FileText size={16} />PDF</Button>
    </div></div>
    <nav className="coach-stats-tabs">{tabs.map(([id, label, subs]) => <div key={id} className="coach-stats-tab" onMouseLeave={() => setMenu(null)}>
      <button className={tab === id ? 'active' : ''} aria-expanded={menu === id} onClick={() => { if (subs.length) setMenu(menu === id ? null : id); else { setTab(id); setSub(''); } }} onMouseEnter={() => subs.length && setMenu(id)}>{t(label)}{subs.length > 0 && <ChevronDown size={14} />}</button>
      {menu === id && <div className="coach-stats-menu" role="menu">{subs.map(s => <button role="menuitem" key={s} onClick={() => { setTab(id); setSub(s); setMenu(null); }}>{t(s)}</button>)}</div>}
    </div>)}</nav>
    {alerts.length > 0 && tab !== 'interaccion' && <button className="coach-alert-strip" onClick={() => { setTab('interaccion'); setSub('Alertas'); }}><AlertTriangle size={16} />{alerts.length} {t('clientes con actividad baja o cambios en su uso')}</button>}
    <h2 className="coach-stats-sub">{t(sub || tabs.find(x => x[0] === tab)![1])}</h2>
    {body}
  </>;
}
function AlertList({ items, tName }: { items: { m: UsageMember; c: Category; alerts: string[] }[]; tName: (id: string | null) => string }) {
  const { t } = useAccountSettings();
  if (!items.length) return <p className="coach-empty">{t('No hay alertas: todos tus clientes usan la app con normalidad.')}</p>;
  return <div className="coach-table">{items.map(({ m, c, alerts }) => <div className="coach-row" key={m.id}><span className="coach-person"><AlertTriangle size={16} /><strong>{m.name}</strong></span><span>{tName(m.trainerId)}</span><span className={`coach-pill ${c === 'Inactivo' ? 'warn' : ''}`}>{t(c)}</span><span>{alerts.map(a => t(a)).join(' · ')}</span></div>)}</div>;
}
export const positions = ['gerente', 'administrador', 'consultor', 'asistente', 'marketing', 'gestor_control'] as const;
export type Position = typeof positions[number];
export function positionLabel(p?: string | null) {
  return ({ gerente: 'Gerente', administrador: 'Administrador', consultor: 'Consultor de estilo de vida', asistente: 'Asistente de consultores', marketing: 'Marketing', comercial: 'Comercial', gestor_control: 'Gestor de control' } as Record<string, string>)[p ?? 'consultor'] ?? 'Consultor de estilo de vida';
}
