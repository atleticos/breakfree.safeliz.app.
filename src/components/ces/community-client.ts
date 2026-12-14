// Community reads/writes go straight to the backend from the device (RLS + SECURITY DEFINER RPCs),
// so the mobile app never depends on the published site's server functions to open Comunidad.
import { supabase } from '@/integrations/supabase/client';
import { communityFeed, type CommunityDirectory, type CommunityGroup } from '@/lib/community.functions';

async function uid() {
  // The session can be momentarily empty while it refreshes on load; wait for it before giving up.
  for (let attempt = 0; attempt < 6; attempt++) {
    const { data } = await supabase.auth.getSession();
    if (data.session?.user.id) return data.session.user.id;
    if (attempt === 2) { const { data: refreshed } = await supabase.auth.refreshSession(); if (refreshed.session?.user.id) return refreshed.session.user.id; }
    await new Promise((r) => setTimeout(r, 500));
  }
  if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/auth')) window.location.assign('/auth');
  throw new Error('Inicia sesión para continuar.');
}
const rpc = (name: string, args?: Record<string, unknown>) => supabase.rpc(name as never, args as never) as unknown as Promise<{ data: unknown; error: unknown }>;

export async function communityDirectory() {
  const userId = await uid();
  const { data, error } = await rpc('ces_community_directory');
  if (error) throw new Error('No se pudo cargar la comunidad.');
  return { ...(data as CommunityDirectory), userId };
}
export async function readCommunityGroup({ data }: { data: { key: string } }) {
  const r = await rpc('ces_group_details', { p_key: data.key });
  if (r.error) throw new Error('No se pudo cargar la comunidad.');
  return r.data as CommunityGroup;
}
export async function readCommunityFeed({ data }: { data: { country: string | null; before?: string | undefined; trainerId?: string | undefined } }) {
  let query = supabase.from('community_posts').select('*').order('created_at', { ascending: false }).limit(25);
  query = data.trainerId ? query.eq('trainer_id', data.trainerId) : data.country ? query.eq('country', data.country).is('trainer_id', null) : query.is('country', null).is('trainer_id', null);
  if (data.before) query = query.lt('created_at', data.before);
  const { data: posts, error } = await query;
  if (error) throw new Error('No se pudieron cargar las publicaciones.');
  const ids = (posts ?? []).map(p => p.id);
  if (!ids.length) return { posts: [], comments: [], likes: [], avatars: {} as Record<string, string> };
  const [comments, likes] = await Promise.all([
    supabase.from('community_comments').select('*').in('post_id', ids).order('created_at').limit(1000),
    supabase.from('community_likes').select('*').in('post_id', ids).limit(10000),
  ]);
  if (comments.error || likes.error) throw new Error('No se pudieron cargar las respuestas.');
  // Profile photos are private; fetch their short-lived links best-effort without blocking the feed.
  let avatars: Record<string, string> = {};
  try { avatars = (await Promise.race([communityFeed({ data }), new Promise<never>((_, j) => setTimeout(() => j(new Error('timeout')), 4000))])).avatars; } catch { /* show initials */ }
  return { posts: posts ?? [], comments: comments.data ?? [], likes: likes.data ?? [], avatars };
}
export async function readTrainerMessages({ data }: { data: { memberId: string; trainerId: string; before?: string | undefined } }) {
  let query = supabase.from('trainer_messages').select('*').eq('member_id', data.memberId).eq('trainer_id', data.trainerId).order('created_at', { ascending: false }).limit(50);
  if (data.before) query = query.lt('created_at', data.before);
  const { data: messages, error } = await query;
  if (error) throw new Error('No se pudieron cargar los mensajes.');
  return (messages ?? []).reverse();
}
export async function publishCommunity({ data }: { data: { body: string; country: string | null; trainerId?: string | undefined; postId?: string | undefined; imagePath?: string | undefined } }) {
  const userId = await uid();
  const body = data.body.trim().slice(0, 2000);
  if (!body && !data.imagePath) throw new Error('Escribe algo o añade una foto.');
  if (data.imagePath && !data.imagePath.startsWith(`${userId}/`)) throw new Error('Imagen no válida.');
  const { data: profile } = await supabase.from('profiles').select('display_name').eq('user_id', userId).maybeSingle();
  const author = { author_id: userId, author_name: profile?.display_name ?? 'Atleta', body: body || '📷', image_path: data.imagePath ?? null };
  const result = data.postId
    ? await supabase.from('community_comments').insert({ ...author, post_id: data.postId }).select('id').single()
    : await supabase.from('community_posts').insert({ ...author, country: data.trainerId ? null : data.country, trainer_id: data.trainerId ?? null }).select('id').single();
  if (result.error) throw new Error('No se pudo publicar. Revisa tu conexión y tu grupo.');
  const reward = await rpc('ces_award_community', { p_action: data.postId ? 'comment' : 'post', p_source: result.data.id });
  return { ok: true, id: result.data.id, awarded: reward.error ? 0 : Number((reward.data as { awarded?: number } | null)?.awarded ?? 0) };
}
export async function likeCommunity({ data }: { data: { postId: string; liked: boolean } }) {
  const userId = await uid();
  const result = data.liked
    ? await supabase.from('community_likes').upsert({ post_id: data.postId, user_id: userId })
    : await supabase.from('community_likes').delete().eq('post_id', data.postId).eq('user_id', userId);
  if (result.error) throw new Error('No se pudo guardar la reacción.');
  if (!data.liked) return { ok: true, awarded: 0 };
  const reward = await rpc('ces_award_community', { p_action: 'like', p_source: data.postId });
  return { ok: true, awarded: reward.error ? 0 : Number((reward.data as { awarded?: number } | null)?.awarded ?? 0) };
}
export async function editCommunityComment({ data }: { data: { commentId: string; body: string } }) {
  const { error } = await supabase.from('community_comments').update({ body: data.body.trim().slice(0, 1000) }).eq('id', data.commentId);
  if (error) throw new Error('No se pudo editar el comentario.');
  return { ok: true };
}
export async function deleteCommunityComment({ data }: { data: { commentId: string } }) {
  const { error } = await supabase.from('community_comments').delete().eq('id', data.commentId);
  if (error) throw new Error('No se pudo eliminar el comentario.');
  return { ok: true };
}
export async function deleteCommunityPost({ data }: { data: { postId: string } }) {
  const { error } = await supabase.from('community_posts').delete().eq('id', data.postId);
  if (error) throw new Error('No se pudo eliminar la publicación.');
  return { ok: true };
}
export async function sendTrainerMessage({ data }: { data: { memberId: string; trainerId: string; body: string } }) {
  const userId = await uid();
  const { error } = await supabase.from('trainer_messages').insert({ member_id: data.memberId, trainer_id: data.trainerId, sender_id: userId, body: data.body.trim().slice(0, 2000) });
  if (error) throw new Error('No se pudo enviar. Revisa tu conexión y la asignación de tu entrenador.');
  return { ok: true };
}
export async function setMyCountry({ data }: { data: { country: string } }) {
  const userId = await uid();
  if (!/^[A-Z]{2}$/.test(data.country)) throw new Error('No se pudo guardar tu país.');
  const { error } = await supabase.from('profiles').update({ country: data.country }).eq('user_id', userId);
  if (error) throw new Error('No se pudo guardar tu país.');
  return { ok: true };
}
export async function saveCommunityGroup({ data }: { data: { key: string; name: string; description: string; avatarPath: string | null; coverPath: string | null } }) {
  const r = await rpc('ces_save_group', { p_key: data.key, p_name: data.name.trim(), p_description: data.description, p_avatar: data.avatarPath, p_cover: data.coverPath });
  if (r.error) throw new Error('No se pudo guardar la comunidad.');
  return { ok: true };
}
export async function assignCommunity({ data }: { data: { memberId: string; country: string; trainerId: string } }) {
  const r = await rpc('ces_assign_community', { p_member: data.memberId, p_country: data.country, p_trainer: data.trainerId });
  if (r.error) throw new Error('No se pudo asignar el grupo. Solo puedes gestionar tus socios o socios sin entrenador.');
  return { ok: true };
}
