import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ClientMetricsEditor } from './client-metrics-editor';
import { assignClientPlan, deleteClient, getClientInfo, listAssignablePlans, setClientPaused, updateClientInfo, updateClientPlan } from '@/lib/client-manage.functions';
import { useAccountSettings } from './account-settings';
import { countries, countryName } from './community-data';

export type ManageMode = 'edit' | 'pause' | 'delete' | null;
type Info = Awaited<ReturnType<typeof getClientInfo>>;

export function useClientInfo(memberId: string, enabled: boolean) {
  return useQuery({ queryKey: ['client-info', memberId], queryFn: () => getClientInfo({ data: { memberId } }), enabled });
}

const goals = ['Perder grasa', 'Ganar músculo', 'Salud', 'Rendimiento', 'Mantenimiento'];

export function ClientManageDialog({ memberId, name, mode, onClose }: { memberId: string; name: string; mode: ManageMode; onClose: () => void }) {
  const { t, settings } = useAccountSettings();
  const qc = useQueryClient();
  const query = useClientInfo(memberId, !!mode);
  const [form, setForm] = useState<(Info & { password: string }) | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (mode && query.data) setForm({ ...query.data, password: '' }); }, [mode, query.data]);
  useEffect(() => { if (query.error) toast.error(t((query.error as Error).message)); }, [query.error]);
  const run = async (fn: () => Promise<unknown>, ok: string) => {
    setBusy(true);
    try { await fn(); toast.success(t(ok)); await qc.invalidateQueries(); onClose(); }
    catch (e) { toast.error(t((e as Error).message)); }
    finally { setBusy(false); }
  };
  const info = query.data;
  const title = mode === 'edit' ? t('Editar cliente') : mode === 'pause' ? (info?.paused ? t('Reactivar cliente') : t('Pausar cliente')) : t('Eliminar cliente');
  const field = (k: 'name' | 'lastName' | 'email' | 'phone' | 'address' | 'birth' | 'height' | 'password', label: string, type = 'text') => form &&
    <label key={k} className="grid gap-1 text-sm">{t(label)}<Input type={type} value={form[k]} autoComplete={k === 'password' ? 'new-password' : undefined} placeholder={k === 'password' ? t('Déjala vacía para no cambiarla') : undefined} onChange={e => setForm({ ...form, [k]: e.target.value })} required={k === 'name' || k === 'email'} /></label>;
  const sel = 'h-10 rounded-full border border-input bg-background px-4 text-sm';
  return <Dialog open={!!mode} onOpenChange={o => { if (!o) onClose(); }}><DialogContent className="coach-client-details max-h-[90vh] overflow-y-auto">
    <DialogTitle>{title}</DialogTitle><DialogDescription>{name}</DialogDescription>
    {!info || (mode === 'edit' && !form) ? <p>{t('Cargando…')}</p> : mode === 'edit' && form ? <Tabs defaultValue="account">
      <TabsList className="grid h-auto w-full grid-cols-2"><TabsTrigger value="account">{t('Datos de cuenta')}</TabsTrigger><TabsTrigger value="progress">{t('Mi progreso')}</TabsTrigger></TabsList>
      <TabsContent value="account"><form className="grid gap-3" onSubmit={e => { e.preventDefault(); const { name, lastName, email, phone, address, country, goal, sex, birth, height, password } = form; run(() => updateClientInfo({ data: { memberId, name, lastName, email, phone, address, country, goal, sex, birth, height: String(height ?? ''), password } }), 'Cliente actualizado'); }}>
      {field('name', 'Nombre')}{field('lastName', 'Apellido')}{field('email', 'Email', 'email')}{field('password', 'Nueva contraseña', 'password')}{field('phone', 'WhatsApp', 'tel')}
      <label className="grid gap-1 text-sm">{t('País')}<select className={sel} value={form.country} onChange={e => setForm({ ...form, country: e.target.value })}><option value="">—</option>{countries.map(c => <option key={c} value={c}>{countryName(c, settings.language)}</option>)}</select></label>
      <label className="grid gap-1 text-sm">{t('Objetivo')}<select className={sel} value={form.goal} onChange={e => setForm({ ...form, goal: e.target.value })}><option value="">{t('Sin objetivo')}</option>{goals.map(g => <option key={g} value={g}>{t(g)}</option>)}</select></label>
      <label className="grid gap-1 text-sm">{t('Sexo')}<select className={sel} value={form.sex} onChange={e => setForm({ ...form, sex: e.target.value })}><option value="">{t('Prefiero no decirlo')}</option><option value="femenino">{t('Femenino')}</option><option value="masculino">{t('Masculino')}</option></select></label>
      {field('birth', 'Fecha de nacimiento', 'date')}{field('height', 'Altura (cm)', 'number')}{field('address', 'Dirección')}
      <ClientPlans memberId={memberId} purchases={info.purchases} />
      <p className="text-sm">{t('Estado')}: {info.paused ? t('Pausado') : t('Activo')}</p>
      <Button type="submit" disabled={busy}>{t('Guardar cambios')}</Button>
    </form></TabsContent><TabsContent value="progress"><ClientMetricsEditor memberId={memberId} /></TabsContent></Tabs> : mode === 'pause' ? <>
      <p>{info.paused ? t('El cliente podrá volver a entrar en la app.') : t('El cliente no podrá entrar en la app hasta que lo reactives. Sus datos se conservan.')}</p>
      <Button disabled={busy} onClick={() => run(() => setClientPaused({ data: { memberId, paused: !info.paused } }), info.paused ? 'Cliente reactivado' : 'Cliente pausado')}>{info.paused ? t('Reactivar') : t('Pausar')}</Button>
    </> : <>
      <p>{t('Se eliminará la cuenta del cliente de forma permanente. Esta acción no se puede deshacer.')}</p>
      <Button variant="destructive" disabled={busy} onClick={() => run(() => deleteClient({ data: { memberId } }), 'Cliente eliminado')}>{t('Eliminar definitivamente')}</Button>
    </>}
  </DialogContent></Dialog>;
}

export function ClientActivitySummary({ memberId }: { memberId: string }) {
  const { t } = useAccountSettings();
  const { data, isPending } = useClientInfo(memberId, true);
  if (isPending) return <p>{t('Cargando…')}</p>;
  if (!data) return null;
  const a = data.activity;
  const tiles: [string, number][] = [['XP', a.xp], ['Racha actual', a.streak], ['Días completados', a.daysCompleted], ['Entrenamientos', a.workouts], ['Comidas registradas', a.foods], ['Lecturas', a.readings]];
  return <section className="grid gap-3">
    <dl className="grid grid-cols-3 gap-2">{tiles.map(([l, v]) => <div key={l} className="rounded-2xl border border-border p-3"><dt className="text-xs text-muted-foreground">{t(l)}</dt><dd className="text-lg font-bold">{v}</dd></div>)}</dl>
    {a.days.length ? <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-muted-foreground">{['Día', 'Completado', 'Entrenos', 'Comidas', 'kcal', 'Lecturas', 'Agua', 'Fruta', 'Pasos', 'Sueño'].map(h => <th key={h} className="p-1">{t(h)}</th>)}</tr></thead>
      <tbody>{[...a.days].reverse().map(d => <tr key={d.day} className="border-t border-border"><td className="p-1">{d.day.replace('w', t('S')).replace('-d', ' · D')}</td><td className="p-1">{d.complete ? '✓' : d.rest ? t('Descanso') : '—'}</td><td className="p-1">{d.workouts}</td><td className="p-1">{d.foods}</td><td className="p-1">{d.kcal}</td><td className="p-1">{d.readings}</td><td className="p-1">{d.water}</td><td className="p-1">{d.fruit}</td><td className="p-1">{d.steps}</td><td className="p-1">{d.sleep}</td></tr>)}</tbody></table></div>
      : <p className="text-sm">{t('Todavía no ha registrado actividad.')}</p>}
  </section>;
}

function ClientPlans({ memberId, purchases }: { memberId: string; purchases: Info['purchases'] }) {
  const { t, settings } = useAccountSettings();
  const qc = useQueryClient();
  const plans = useQuery({ queryKey: ['client-plans', memberId], queryFn: () => listAssignablePlans({ data: { memberId } }) });
  const [productId, setProductId] = useState('');
  const [status, setStatus] = useState<'completed' | 'pending'>('completed');
  const [busy, setBusy] = useState(false);
  const sel = 'h-10 rounded-full border border-input bg-background px-4 text-sm';
  const act = async (fn: () => Promise<unknown>, ok: string) => {
    setBusy(true);
    try { await fn(); toast.success(t(ok)); await qc.invalidateQueries({ queryKey: ['client-info', memberId] }); setProductId(''); }
    catch (e) { toast.error(t((e as Error).message)); } finally { setBusy(false); }
  };
  return <div className="grid gap-2 text-sm"><strong>{t('Planes comprados')}</strong>
    {purchases.length ? <ul className="grid gap-2">{purchases.map(p => <li key={p.id} className="flex flex-wrap items-center gap-2 rounded-2xl border border-border p-2">
      <span className="flex-1 min-w-[8rem]">{p.title} · {new Date(p.date).toLocaleDateString(settings.language)}</span>
      <select className={sel} aria-label={t('Estado')} disabled={busy} value={p.status} onChange={e => act(() => updateClientPlan({ data: { memberId, saleId: p.id, status: e.target.value as 'pending' | 'completed' | 'cancelled' } }), 'Plan actualizado')}>
        <option value="completed">{t('Pagado')}</option><option value="pending">{t('Pendiente')}</option><option value="cancelled">{t('Cancelado')}</option>{p.status === 'refunded' && <option value="refunded" disabled>{t('Reembolsado')}</option>}
      </select></li>)}</ul> : <p>{t('Todavía no ha comprado ningún plan.')}</p>}
    {plans.data && !plans.data.length ? <p className="text-muted-foreground">{t('No hay planes activos en la tienda para asignar.')}</p> :
    <div className="flex flex-wrap gap-2">
      <select className={`${sel} flex-1 min-w-[10rem]`} aria-label={t('Asignar nuevo plan')} value={productId} onChange={e => setProductId(e.target.value)}><option value="">{t('Asignar nuevo plan')}…</option>{plans.data?.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</select>
      <select className={sel} aria-label={t('Estado')} value={status} onChange={e => setStatus(e.target.value as 'completed' | 'pending')}><option value="completed">{t('Pagado')}</option><option value="pending">{t('Pendiente')}</option></select>
      <Button type="button" variant="outline" disabled={!productId || busy} onClick={() => act(() => assignClientPlan({ data: { memberId, productId, status } }), 'Plan asignado')}>{t('Asignar')}</Button>
    </div>}
  </div>;
}
