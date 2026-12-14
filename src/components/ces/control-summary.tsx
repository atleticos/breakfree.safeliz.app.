import { useMemo, useState, type CSSProperties } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MessageCircle, Search } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { countryName } from './community-data';
import { matchesPerson } from './person-search';

type Row = { id: string; name: string; position: 'consultor' | 'asistente'; country: string | null; phone: string | null; sales: number; clients: number; recentClients: number; lastClientAt: string | null };
type Sort = 'urgencia' | 'ventas' | 'nombre';

/** Colores de marca para los recuadros de asistentes; se repiten si hay más de seis. */
const TILE_COLORS = ['oklch(.62 .13 190)', 'oklch(.52 .13 245)', 'oklch(.62 .14 290)', 'oklch(.70 .14 155)', 'oklch(.78 .15 75)', 'oklch(.72 .17 25)'];

export const daysSince = (iso: string | null, now = Date.now()) => iso ? Math.max(0, Math.floor((now - new Date(iso).getTime()) / 86400000)) : null;
/** 0 = muy activo (verde) … 1 = muy inactivo (rojo). Sin clientes nunca = 1. */
export const heat = (days: number | null) => days === null ? 1 : Math.min(1, days / 30);

export function ControlSummary() {
  const [sort, setSort] = useState<Sort>('urgencia');
  const [q, setQ] = useState('');
  const [year, setYear] = useState<number | null>(new Date().getFullYear());
  const [month, setMonth] = useState<number | null>(null);
  const [role, setRole] = useState<'todos' | 'consultor' | 'asistente'>('todos');
  const { data = [], isLoading, isError } = useQuery({ queryKey: ['controller-activity', year, month], refetchInterval: 10000, refetchIntervalInBackground: true, refetchOnWindowFocus: 'always', staleTime: 0, queryFn: async () => {
    const { data, error } = await supabase.rpc('ces_controller_activity_period' as never, { p_year: year, p_month: year ? month : null } as never);
    if (error) throw error; return (data ?? []) as unknown as Row[];
  } });
  const rows = useMemo(() => data.filter(r => (role === 'todos' || r.position === role) && matchesPerson(q, r.name)).map(r => ({ ...r, days: daysSince(r.lastClientAt) })).sort((a, b) =>
    sort === 'ventas' ? b.sales - a.sales : sort === 'nombre' ? a.name.localeCompare(b.name) : heat(b.days) - heat(a.days) || a.recentClients - b.recentClients), [data, sort, role, q]);
  const total = (p: Row['position']) => data.filter(r => r.position === p).reduce((s, r) => s + r.sales, 0);
  return <section className="consultants">
    <div className="coach-title"><h1>Resumen</h1></div>
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
      <div className="panel" style={{ padding: 16, flex: 1, minWidth: 160 }}><small>Ventas de consultores</small><strong style={{ display: 'block', fontSize: 28 }}>{total('consultor')}</strong></div>
      {data.filter(r => r.position === 'asistente').map((a, i) => <div key={a.id} className="panel control-tile" style={{ padding: 16, flex: 1, minWidth: 160, '--tile': TILE_COLORS[i % TILE_COLORS.length] } as CSSProperties}><small>Ventas del equipo de {a.name}{a.country ? ` · ${countryName(a.country)}` : ''}</small><strong style={{ display: 'block', fontSize: 28 }}>{a.sales}</strong></div>)}
    </div>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
      <label style={{ display: 'flex', alignItems: 'center', gap: 6, flex: '1 1 220px' }}><Search size={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar por nombre" aria-label="Buscar por nombre" style={{ flex: 1 }} /></label>
      <select value={sort} onChange={e => setSort(e.target.value as Sort)}><option value="urgencia">Ordenar: escribir primero</option><option value="ventas">Ordenar: más ventas</option><option value="nombre">Ordenar: nombre</option></select>
      <select value={role} onChange={e => setRole(e.target.value as typeof role)}><option value="todos">Consultores y asistentes</option><option value="consultor">Solo consultores</option><option value="asistente">Solo asistentes</option></select>
      <select aria-label="Año" value={year ?? ''} onChange={e => { const v = e.target.value ? Number(e.target.value) : null; setYear(v); if (!v) setMonth(null); }}><option value="">Todos los años</option>{Array.from({ length: 4 }, (_, i) => new Date().getFullYear() - i).map(y => <option key={y} value={y}>{y}</option>)}</select>
      <select aria-label="Mes" value={month ?? ''} disabled={!year} onChange={e => setMonth(e.target.value ? Number(e.target.value) : null)}><option value="">Todos los meses</option>{['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'].map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select>
      <small style={{ alignSelf: 'center' }}>Verde: carga clientes seguido · Rojo: hace tiempo que no carga</small>
    </div>
    {isError && !data.length ? <p>No se pudo cargar el resumen. Reintentando…</p> : isLoading ? <p>Cargando…</p> : rows.length === 0 ? <p>{q ? 'Nadie coincide con esa búsqueda.' : 'No hay consultores ni asistentes todavía.'}</p> :
      <div style={{ display: 'grid', gap: 8 }}>{rows.map(r => { const h = heat(r.days); return <div key={r.id} className="panel" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, borderLeft: `8px solid hsl(${Math.round(120 - h * 120)} 75% 45%)` }}>
        <div style={{ flex: 1, minWidth: 0 }}><strong>{r.name}</strong><small style={{ display: 'block' }}>{r.position === 'asistente' ? 'Asistente' : 'Consultor'}{r.country ? ` · ${countryName(r.country)}` : ''}</small></div>
        <div style={{ textAlign: 'center' }}><strong>{r.sales}</strong><small style={{ display: 'block' }}>ventas</small></div>
        <div style={{ textAlign: 'center' }}><strong>{r.recentClients}</strong><small style={{ display: 'block' }}>clientes 30 días</small></div>
        <div style={{ textAlign: 'center', minWidth: 90, padding: '4px 10px', borderRadius: 999, background: `hsl(${Math.round(120 - h * 120)} 75% 45% / .18)` }}><strong>{r.days === null ? 'Nunca' : `${r.days} d`}</strong><small style={{ display: 'block' }}>último cliente</small></div>
        {r.phone && <a href={`https://wa.me/${r.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" aria-label="WhatsApp"><MessageCircle size={20} /></a>}
      </div>; })}</div>}
  </section>;
}
