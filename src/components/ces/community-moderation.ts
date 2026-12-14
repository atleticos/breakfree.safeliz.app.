import { supabase } from '@/integrations/supabase/client';
const key = (uid: string) => `bf-blocked:${uid}`;
export function readBlocked(uid: string): string[] { try { const v: unknown = JSON.parse(localStorage.getItem(key(uid)) ?? '[]'); return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []; } catch { return []; } }
export function blockUser(uid: string, target: string) { const next = [...new Set([...readBlocked(uid), target])]; localStorage.setItem(key(uid), JSON.stringify(next)); window.dispatchEvent(new Event('bf-blocked')); }
// Reports reuse the technical-support inbox so staff review them within 24 h.
export async function reportContent(kind: 'publicación' | 'comentario', id: string, author: string, body: string, reason: string) {
  const { data: { user } } = await supabase.auth.getUser(); if (!user) throw new Error('Vuelve a iniciar sesión.');
  const { error } = await supabase.from('support_reports').insert({ user_id: user.id, reporter_name: '', reporter_email: user.email ?? '', category: 'Contenido inapropiado', body: `Reporte de ${kind} ${id} de ${author}. Motivo: ${reason}. Texto: ${body.slice(0, 500)}`, device: navigator.userAgent.slice(0, 300) });
  if (error) throw new Error('No se pudo enviar el reporte.');
}
