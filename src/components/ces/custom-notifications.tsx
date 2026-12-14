import { useEffect, useState } from 'react';
import { useQuery, useQueryClient, queryOptions } from '@tanstack/react-query';
import { Bell, Plus, Trash2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useAccountSettings } from './account-settings';

export type CustomNotification = { id: string; title: string; body: string; send_time: string; weekdays: number[]; audience: string; active: boolean };

export const customNotificationsOptions = () => queryOptions({
  queryKey: ['custom-notifications'],
  queryFn: async () => {
    const { data, error } = await supabase.from('custom_notifications').select('id,title,body,send_time,weekdays,audience,active').order('send_time');
    if (error) throw error;
    return (data ?? []) as CustomNotification[];
  },
});

const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export function NotificationsManager() {
  const { t } = useAccountSettings();
  const qc = useQueryClient();
  const { data = [], error } = useQuery(customNotificationsOptions());
  const [form, setForm] = useState({ title: '', body: '', send_time: '09:00', weekdays: [0, 1, 2, 3, 4, 5, 6] });
  const [msg, setMsg] = useState('');
  const refresh = () => qc.invalidateQueries({ queryKey: ['custom-notifications'] });
  const create = async () => {
    if (!form.title.trim() || !form.body.trim() || !form.weekdays.length) { setMsg(t('Completa título, mensaje y al menos un día.')); return; }
    const { error: e } = await supabase.from('custom_notifications').insert({ ...form, title: form.title.trim(), body: form.body.trim() });
    if (e) { setMsg(t('No se pudo guardar.')); return; }
    setForm({ ...form, title: '', body: '' }); setMsg(t('Notificación programada.')); void refresh();
  };
  const toggle = async (n: CustomNotification) => { await supabase.from('custom_notifications').update({ active: !n.active }).eq('id', n.id); void refresh(); };
  const remove = async (n: CustomNotification) => { await supabase.from('custom_notifications').delete().eq('id', n.id); void refresh(); };
  return <>
    <div className="coach-title"><h1>{t('Notificaciones')}</h1></div>
    <div className="coach-card coach-settings">
      <h2><Bell size={18} /> {t('Nueva notificación')}</h2>
      <label>{t('Título')}<input value={form.title} maxLength={80} onChange={e => setForm({ ...form, title: e.target.value })} /></label>
      <label>{t('Mensaje')}<textarea value={form.body} maxLength={300} rows={3} onChange={e => setForm({ ...form, body: e.target.value })} /></label>
      <label>{t('Hora')}<input type="time" value={form.send_time} onChange={e => setForm({ ...form, send_time: e.target.value })} /></label>
      <div className="coach-row-actions">{dayNames.map((d, i) => <Button key={d} size="sm" variant={form.weekdays.includes(i) ? 'default' : 'outline'} onClick={() => setForm({ ...form, weekdays: form.weekdays.includes(i) ? form.weekdays.filter(x => x !== i) : [...form.weekdays, i] })}>{t(d)}</Button>)}</div>
      <Button onClick={create}><Plus size={16} />{t('Programar')}</Button>
      {msg && <p className="coach-muted" role="status">{msg}</p>}
      <p className="coach-muted">{t('Se muestran a la hora local de cada usuario que tenga activadas las notificaciones en su teléfono.')}</p>
    </div>
    {error && <p role="alert">{t('No se pudieron cargar las notificaciones.')}</p>}
    <div className="coach-card">{data.length === 0 ? <p className="coach-muted">{t('Aún no hay notificaciones programadas.')}</p> : data.map(n => <div key={n.id} className="coach-row-actions" style={{ justifyContent: 'space-between' }}>
      <span><strong>{n.send_time} · {n.title}</strong><br /><small>{n.body}</small><br /><small>{n.weekdays.map(i => t(dayNames[i] ?? '')).join(' ')}</small></span>
      <span><Button size="sm" variant="outline" onClick={() => toggle(n)}>{n.active ? t('Pausar') : t('Activar')}</Button><Button size="icon" variant="ghost" aria-label={t('Eliminar')} onClick={() => remove(n)}><Trash2 size={16} /></Button></span>
    </div>)}</div>
  </>;
}

const key = (uid: string, id: string) => `breakfree-custom-notif:${uid}:${id}`;
const today = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

/** Shows staff-scheduled notifications on this device at their local time. */
export function useCustomNotifications(userId: string | undefined, enabled: boolean) {
  useEffect(() => {
    if (!userId || !enabled || typeof window === 'undefined' || !('Notification' in window)) return;
    let list: CustomNotification[] = [];
    const load = async () => { const { data } = await supabase.from('custom_notifications').select('id,title,body,send_time,weekdays,audience,active').eq('active', true); list = (data ?? []) as CustomNotification[]; };
    const check = () => {
      if (Notification.permission !== 'granted') return;
      const now = new Date(); const minutes = now.getHours() * 60 + now.getMinutes();
      for (const n of list) {
        const [h, m] = n.send_time.split(':').map(Number);
        if (h === undefined || m === undefined || !n.weekdays.includes(now.getDay()) || minutes < h * 60 + m) continue;
        try { if (localStorage.getItem(key(userId, n.id)) === today(now)) continue; localStorage.setItem(key(userId, n.id), today(now)); } catch { continue; }
        const opts: NotificationOptions = { body: n.body, icon: '/icon-192.png', tag: `custom-${n.id}` };
        void navigator.serviceWorker?.getRegistration().then(r => { if (r) return r.showNotification(n.title, opts); new Notification(n.title, opts); return undefined; }).catch(() => undefined);
      }
    };
    void load().then(check);
    const timer = window.setInterval(check, 60000);
    const reload = window.setInterval(() => void load(), 900000);
    return () => { window.clearInterval(timer); window.clearInterval(reload); };
  }, [userId, enabled]);
}
