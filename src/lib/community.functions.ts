import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

export type CommunityDirectory = {
  membership?: { country: string; trainerId: string; trainerName: string } | null;
  members?: { id: string; name: string; email?: string | null; country: string | null; trainerId: string | null }[];
  trainers?: { id: string; name: string; email?: string | null; position?: string; extraPositions?: string[]; country?: string | null; whatsapp?: string | null; lastActiveAt?: string | null }[];
  position?: string;
  myCountry?: string | null;
  coach?: { id: string; name: string; whatsapp: string | null } | null;
};
export const communityDirectory = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.rpc('ces_community_directory');
  if (error) throw new Error('No se pudo cargar la comunidad.');
  return { ...data as CommunityDirectory, userId: context.userId };
});
export const communityFeed = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ country: z.string().regex(/^[A-Z]{2}$/).nullable(), trainerId: z.string().uuid().optional(), before: z.string().datetime().optional() }).parse(input))
  .handler(async ({ context, data }) => {
    let query = context.supabase.from('community_posts').select('*').order('created_at', { ascending: false }).limit(25);
    query = data.trainerId ? query.eq('trainer_id', data.trainerId) : data.country ? query.eq('country', data.country).is('trainer_id', null) : query.is('country', null).is('trainer_id', null);
    if (data.before) query = query.lt('created_at', data.before);
    const { data: posts, error } = await query;
    if (error) throw new Error('No se pudieron cargar las publicaciones.');
    const ids = (posts ?? []).map(p => p.id);
    if (!ids.length) return { posts: [], comments: [], likes: [], avatars: {} as Record<string, string> };
    const [comments, likes] = await Promise.all([
      context.supabase.from('community_comments').select('*').in('post_id', ids).order('created_at').limit(1000),
      context.supabase.from('community_likes').select('*').in('post_id', ids).limit(10000),
    ]);
    if (comments.error || likes.error) throw new Error('No se pudieron cargar las respuestas.');
    const authorIds = [...new Set([...(posts ?? []).map(p => p.author_id), ...(comments.data ?? []).map(c => c.author_id)])];
    const avatars: Record<string, string> = {};
    if (authorIds.length) {
      const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
      const { data: profiles } = await supabaseAdmin.from('profiles').select('user_id, basics').in('user_id', authorIds);
      await Promise.all((profiles ?? []).map(async profile => {
        const path = (profile.basics as { avatarPath?: string } | null)?.avatarPath;
        if (!path) return;
        const { data: signed } = await supabaseAdmin.storage.from('progress-photos').createSignedUrl(path, 300);
        if (signed?.signedUrl) avatars[profile.user_id] = signed.signedUrl;
      }));
    }
    return { posts: posts ?? [], comments: comments.data ?? [], likes: likes.data ?? [], avatars };
  });
/** Short-lived photo links for the people shown in the league; ids come from the caller's own league read, never from input. */
export const leagueAvatars = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.rpc('ces_league');
  const avatars: Record<string, string> = {};
  if (error || !data) return avatars;
  const league = data as unknown as { weekly?: { id: string }[]; overall?: { id: string }[] };
  const ids = [...new Set([...(league.weekly ?? []), ...(league.overall ?? [])].map(row => row.id))];
  if (!ids.length) return avatars;
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data: profiles } = await supabaseAdmin.from('profiles').select('user_id, basics').in('user_id', ids);
  await Promise.all((profiles ?? []).map(async profile => {
    const path = (profile.basics as { avatarPath?: string } | null)?.avatarPath;
    if (!path) return;
    const { data: signed } = await supabaseAdmin.storage.from('progress-photos').createSignedUrl(path, 300);
    if (signed?.signedUrl) avatars[profile.user_id] = signed.signedUrl;
  }));
  return avatars;
});
export const publishCommunity = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ body: z.string().trim().max(2000), country: z.string().regex(/^[A-Z]{2}$/).nullable(), trainerId: z.string().uuid().optional(), postId: z.string().uuid().optional(), imagePath: z.string().max(300).optional() }).parse(input))
  .handler(async ({ context, data }) => {
    const { data: profile, error: readError } = await context.supabase.from('profiles').select('display_name').eq('user_id', context.userId).maybeSingle();
    if (readError) throw new Error('No se pudo verificar tu perfil.');
    if (!data.body && !data.imagePath) throw new Error('Escribe algo o añade una foto.');
    if (data.imagePath && !data.imagePath.startsWith(`${context.userId}/`)) throw new Error('Imagen no válida.');
    const author = { author_id: context.userId, author_name: profile?.display_name ?? 'Atleta', body: data.body || '📷', image_path: data.imagePath ?? null };
    const result = data.postId
      ? await context.supabase.from('community_comments').insert({ ...author, post_id: data.postId }).select('id').single()
      : await context.supabase.from('community_posts').insert({ ...author, country: data.trainerId ? null : data.country, trainer_id: data.trainerId ?? null }).select('id').single();
    if (result.error) throw new Error('No se pudo publicar. Revisa tu conexión y tu grupo.');
    const reward = await context.supabase.rpc('ces_award_community', { p_action: data.postId ? 'comment' : 'post', p_source: result.data.id } as never);
    if (reward.error) throw new Error('La publicación se guardó, pero no se pudieron registrar sus puntos.');
    return { ok: true, id: result.data.id, awarded: Number((reward.data as { awarded?: number } | null)?.awarded ?? 0) };
  });
export const likeCommunity = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ postId: z.string().uuid(), liked: z.boolean() }).parse(input))
  .handler(async ({ context, data }) => {
    const result = data.liked
      ? await context.supabase.from('community_likes').upsert({ post_id: data.postId, user_id: context.userId })
      : await context.supabase.from('community_likes').delete().eq('post_id', data.postId).eq('user_id', context.userId);
    if (result.error) throw new Error('No se pudo guardar la reacción.');
    if (!data.liked) return { ok: true, awarded: 0 };
    const reward = await context.supabase.rpc('ces_award_community', { p_action: 'like', p_source: data.postId } as never);
    if (reward.error) throw new Error('La reacción se guardó, pero no se pudieron registrar sus puntos.');
    return { ok: true, awarded: Number((reward.data as { awarded?: number } | null)?.awarded ?? 0) };
  });
export const editCommunityComment = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ commentId: z.string().uuid(), body: z.string().trim().min(1).max(1000) }).parse(input))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from('community_comments').update({ body: data.body }).eq('id', data.commentId);
    if (error) throw new Error('No se pudo editar el comentario.');
    return { ok: true };
  });
export const deleteCommunityComment = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ commentId: z.string().uuid() }).parse(input))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from('community_comments').delete().eq('id', data.commentId);
    if (error) throw new Error('No se pudo eliminar el comentario.');
    return { ok: true };
  });
export const deleteCommunityPost = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ postId: z.string().uuid() }).parse(input))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from('community_posts').delete().eq('id', data.postId);
    if (error) throw new Error('No se pudo eliminar la publicación.');
    return { ok: true };
  });
export const assignCommunity = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ memberId: z.string().uuid(), country: z.string().regex(/^[A-Z]{2}$/), trainerId: z.string().uuid() }).parse(input))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.rpc('ces_assign_community', { p_member: data.memberId, p_country: data.country, p_trainer: data.trainerId });
    if (error) throw new Error('No se pudo asignar el grupo. Solo puedes gestionar tus socios o socios sin entrenador.');
    return { ok: true };
  });
export const readTrainerMessages = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ memberId: z.string().uuid(), trainerId: z.string().uuid(), before: z.string().datetime().optional() }).parse(input))
  .handler(async ({ context, data }) => {
    let query = context.supabase.from('trainer_messages').select('*').eq('member_id', data.memberId).eq('trainer_id', data.trainerId).order('created_at', { ascending: false }).limit(50);
    if (data.before) query = query.lt('created_at', data.before);
    const { data: messages, error } = await query;
    if (error) throw new Error('No se pudieron cargar los mensajes.');
    return (messages ?? []).reverse();
  });
export const sendTrainerMessage = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ memberId: z.string().uuid(), trainerId: z.string().uuid(), body: z.string().trim().min(1).max(2000) }).parse(input))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from('trainer_messages').insert({ member_id: data.memberId, trainer_id: data.trainerId, sender_id: context.userId, body: data.body });
    if (error) throw new Error('No se pudo enviar. Revisa tu conexión y la asignación de tu entrenador.');
    return { ok: true };
  });export const setMyCountry = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ country: z.string().regex(/^[A-Z]{2}$/) }).parse(input))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from('profiles').update({ country: data.country }).eq('user_id', context.userId);
    if (error) throw new Error('No se pudo guardar tu país.');
    return { ok: true };
  });
export const setStaffWhatsapp = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ userId: z.string().uuid(), phone: z.string().trim().regex(/^\+?[0-9 ()-]{6,24}$/) }).parse(input))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.rpc('ces_set_whatsapp', { p_user: data.userId, p_phone: data.phone });
    if (error) throw new Error('No se pudo guardar el WhatsApp.');
    return { ok: true };
  });

const groupKey = z.string().regex(/^(international|country:[A-Z]{2}|trainer:[0-9a-f-]{36})$/);
export type CommunityGroup = { key: string; name: string; description: string; avatarPath: string | null; coverPath: string | null; memberCount: number; canEdit: boolean };
export const readCommunityGroup = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ key: groupKey }).parse(input))
  .handler(async ({ context, data }) => {
    const result = await context.supabase.rpc('ces_group_details', { p_key: data.key });
    if (result.error) throw new Error('No se pudo cargar la comunidad.');
    return result.data as unknown as CommunityGroup;
  });
export const saveCommunityGroup = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ key: groupKey, name: z.string().trim().min(1).max(100), description: z.string().max(2000), avatarPath: z.string().max(300).nullable(), coverPath: z.string().max(300).nullable() }).parse(input))
  .handler(async ({ context, data }) => {
    const result = await context.supabase.rpc('ces_save_group', { p_key: data.key, p_name: data.name, p_description: data.description, p_avatar: data.avatarPath, p_cover: data.coverPath } as never);
    if (result.error) throw new Error('No se pudo guardar la comunidad.');
    return { ok: true };
  });
