import { useEffect, useRef, useState } from 'react';
import { Camera, LifeBuoy, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useAccountSettings } from './account-settings';
import { useCES } from './provider';
import { SupportContact } from './support-contact';

type Basics = Record<string, unknown> & { beforePath?: string; afterPath?: string };

export function BeforeAfterPhotos() {
  const { user } = useCES(); const { t } = useAccountSettings();
  const [urls, setUrls] = useState<{ before?: string; after?: string }>({}); const [msg, setMsg] = useState('');
  const refs = { before: useRef<HTMLInputElement>(null), after: useRef<HTMLInputElement>(null) };
  async function load() {
    if (!user) return; const { data } = await supabase.from('profiles').select('basics').eq('user_id', user.id).maybeSingle();
    const b = (data?.basics ?? {}) as Basics; const next: { before?: string; after?: string } = {};
    for (const k of ['before', 'after'] as const) { const p = b[`${k}Path`]; if (p) { const { data: l } = await supabase.storage.from('progress-photos').createSignedUrl(p, 300); if (l?.signedUrl) next[k] = l.signedUrl; } }
    setUrls(next);
  }
  useEffect(() => { void load(); }, [user?.id]);
  async function upload(kind: 'before' | 'after', file: File) {
    if (!user) return; if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) { setMsg(t('Selecciona una imagen de menos de 5 MB.')); return; }
    const path = `${user.id}/${kind}-${crypto.randomUUID()}`;
    const { error } = await supabase.storage.from('progress-photos').upload(path, file, { contentType: file.type }); if (error) { setMsg(t('No se pudo subir la foto.')); return; }
    const { data } = await supabase.from('profiles').select('basics').eq('user_id', user.id).single();
    const { error: e2 } = await supabase.from('profiles').update({ basics: { ...(data?.basics as Record<string, never>), [`${kind}Path`]: path } }).eq('user_id', user.id);
    if (e2) { setMsg(t('No se pudo vincular la foto.')); return; } setMsg(t('Foto privada guardada.')); void load();
  }
  return <section className="detail-panel"><h2>{t('Fotos del antes y después')}</h2><div className="before-after">{(['before', 'after'] as const).map(k => <div key={k} className="before-after-slot"><span className="eyebrow">{t(k === 'before' ? 'ANTES' : 'DESPUÉS')}</span>{urls[k] ? <img loading="lazy" decoding="async" src={urls[k]} alt={t(k === 'before' ? 'Foto del antes' : 'Foto del después')} /> : <div className="before-after-empty"><Camera size={22} /></div>}<input hidden ref={refs[k]} type="file" accept="image/*" onChange={e => { const f = e.target.files?.[0]; if (f) void upload(k, f); e.target.value = ''; }} /><Button variant="outline" size="sm" onClick={() => refs[k].current?.click()}>{t(urls[k] ? 'Cambiar' : 'Subir')}</Button></div>)}</div><small>{t('Solo tu cuenta puede leer estas fotos.')}</small>{msg && <p className="form-message" role="status">{msg}</p>}</section>;
}

export function SupportReport({ name }: { name: string }) {
  const { user } = useCES(); const { t } = useAccountSettings();
  const [category, setCategory] = useState('general'); const [body, setBody] = useState(''); const [state, setState] = useState<'idle' | 'busy' | 'sent' | 'error'>('idle');
  async function send() {
    const text = body.trim(); if (!user || text.length < 5 || text.length > 2000) { setState('error'); return; }
    setState('busy');
    const { error } = await supabase.from('support_reports').insert({ user_id: user.id, reporter_name: name.slice(0, 120), reporter_email: user.email ?? '', category, body: text, device: navigator.userAgent.slice(0, 300) });
    if (error) { setState('error'); return; } setBody(''); setState('sent');
  }
  return <section className="detail-panel"><h2><LifeBuoy size={18} /> {t('Reportar un problema técnico')}</h2><p>{t('Tu mensaje llega al equipo de servicio técnico.')}</p><label>{t('Tipo de problema')}<select value={category} onChange={e => setCategory(e.target.value)}><option value="general">{t('General')}</option><option value="acceso">{t('Acceso o contraseña')}</option><option value="progreso">{t('Progreso o puntos')}</option><option value="pagos">{t('Pagos')}</option><option value="notificaciones">{t('Notificaciones')}</option></select></label><label>{t('Describe el problema')}<textarea rows={4} maxLength={2000} value={body} onChange={e => { setBody(e.target.value); if (state !== 'busy') setState('idle'); }} /></label><Button disabled={state === 'busy' || body.trim().length < 5} onClick={send}>{t('Enviar reporte')}</Button>{state === 'sent' && <p className="form-message" role="status"><CheckCircle2 size={15} /> {t('Reporte enviado. Te responderemos pronto.')}</p>}{state === 'error' && <p className="form-message" role="status">{t('No se pudo enviar. Escribe al menos 5 caracteres y revisa tu conexión.')}</p>}</section>;
}

type Report = { id: string; reporter_name: string; reporter_email: string; category: string; body: string; status: string; created_at: string };
export function SupportInbox() {
  const { t } = useAccountSettings(); const { role } = useCES();
  const [rows, setRows] = useState<Report[]>([]); const [agents, setAgents] = useState<string[]>([]); const [trainers, setTrainers] = useState<{ id: string; name: string }[]>([]);
  async function load() {
    const { data } = await supabase.from('support_reports').select('id,reporter_name,reporter_email,category,body,status,created_at').order('created_at', { ascending: false }).limit(200); setRows(data ?? []);
    const { data: a } = await supabase.from('support_agents').select('user_id'); setAgents((a ?? []).map(x => x.user_id));
    if (role === 'admin') { const { data: d } = await supabase.rpc('ces_community_directory'); setTrainers(((d as { trainers?: { id: string; name: string }[] })?.trainers) ?? []); }
  }
  useEffect(() => { void load(); }, [role]);
  async function toggle(id: string, on: boolean) { if (on) await supabase.from('support_agents').insert({ user_id: id }); else await supabase.from('support_agents').delete().eq('user_id', id); void load(); }
  async function resolve(id: string, status: string) { await supabase.from('support_reports').update({ status }).eq('id', id); void load(); }
  return <><h1 className="coach-title">{t('Servicio técnico')}</h1>
    <SupportContact editable />
    {role === 'admin' && <div className="detail-panel"><h2>{t('Staff con rol de servicio técnico')}</h2>{trainers.map(x => <label key={x.id} className="checkbox-label"><input type="checkbox" checked={agents.includes(x.id)} onChange={e => void toggle(x.id, e.target.checked)} />{x.name}</label>)}</div>}
    {rows.length === 0 ? <p className="coach-muted">{t('No hay reportes. Solo el staff de servicio técnico y los administradores los ven.')}</p> : <div className="support-list">{rows.map(r => <article key={r.id} className="detail-panel"><div className="support-head"><strong>{r.reporter_name || r.reporter_email}</strong><span className={`coach-pill ${r.status === 'open' ? '' : 'ok'}`}>{t(r.status === 'open' ? 'Abierto' : 'Resuelto')}</span></div><small>{r.reporter_email} · {t(r.category)} · {new Date(r.created_at).toLocaleString()}</small><p>{r.body}</p><Button size="sm" variant="outline" onClick={() => void resolve(r.id, r.status === 'open' ? 'resolved' : 'open')}>{t(r.status === 'open' ? 'Marcar resuelto' : 'Reabrir')}</Button></article>)}</div>}</>;
}
