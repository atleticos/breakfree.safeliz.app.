import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

type Ctx = { supabase: any; userId: string };
async function authorize(context: Ctx, memberId: string) {
  const { data: caller } = await context.supabase.from('user_roles').select('role').eq('user_id', context.userId).maybeSingle();
  if (caller?.role !== 'staff' && caller?.role !== 'admin') throw new Error('Se requiere acceso de staff.');
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  if (caller.role === 'admin') return supabaseAdmin; // managers manage every account, whatever its role
  const { data: target } = await supabaseAdmin.from('user_roles').select('role').eq('user_id', memberId).maybeSingle();
  if (target?.role === 'admin' || target?.role === 'staff') throw new Error('Solo se pueden gestionar clientes.');
  {
    const { data: m } = await supabaseAdmin.from('community_memberships').select('trainer_id').eq('user_id', memberId).maybeSingle();
    if (!m) throw new Error('Este cliente no está asignado a tu equipo.');
    const { data: sees } = await context.supabase.rpc('ces_sees_trainer', { p_trainer: m.trainer_id });
    if (!sees) throw new Error('Este cliente no está asignado a tu equipo.');
  }
  return supabaseAdmin;
}
const id = z.object({ memberId: z.string().uuid() });

export const getClientInfo = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => id.parse(i))
  .handler(async ({ context, data }) => {
    const admin = await authorize(context, data.memberId);
    const [{ data: u }, { data: p }, { data: sales }] = await Promise.all([
      admin.auth.admin.getUserById(data.memberId),
      admin.from('profiles').select('display_name,basics,country,progress').eq('user_id', data.memberId).maybeSingle(),
      admin.from('catalog_sales').select('id,created_at,status,catalog_products(title)').eq('buyer_id', data.memberId).order('created_at', { ascending: false }),
    ]);
    const b = (p?.basics ?? {}) as Record<string, unknown>;
    const str = (k: string) => String(b[k] ?? '');
    const banned = u.user?.banned_until ? Date.parse(u.user.banned_until) > Date.now() : false;
    const prog = (p?.progress ?? {}) as Record<string, any>;
    const days = Object.entries((prog['days'] ?? {}) as Record<string, any>)
      .filter(([k]) => /^w\d+-d\d$/.test(k))
      .sort(([a], [c]) => { const [aw, ad] = a.slice(1).split('-d').map(Number); const [cw, cd] = c.slice(1).split('-d').map(Number); return (aw! - cw!) || (ad! - cd!); })
      .map(([k, d]) => ({
        day: k, complete: d?.dayComplete === true, rest: d?.rest === true,
        workouts: Object.keys(d?.workoutLogs ?? {}).length, foods: Array.isArray(d?.foods) ? d.foods.length : 0,
        kcal: Array.isArray(d?.foods) ? Math.round(d.foods.reduce((n: number, f: any) => n + (Number(f?.kcal) || 0), 0)) : 0,
        readings: Array.isArray(d?.lessons) ? d.lessons.length : 0,
        water: Number(d?.water) || 0, fruit: Number(d?.fruit) || 0, steps: Number(d?.steps) || 0, sleep: Number(d?.sleep) || 0,
      }));
    let streak = 0; for (let i = days.length - 1; i >= 0 && days[i]!.complete; i--) streak++;
    return {
      name: p?.display_name ?? '', lastName: str('lastName'), email: u.user?.email ?? '', phone: str('phone'), address: str('address'),
      country: p?.country ?? str('country'), goal: str('goal'), sex: str('sex'), birth: str('birth'), height: str('height'), paused: banned,
      purchases: (sales ?? []).map((s: any) => ({ id: s.id as string, title: s.catalog_products?.title ?? '—', status: s.status, date: s.created_at })),
      activity: { xp: Number(prog['xp']) || 0, coins: Number(prog['coins']) || 0, streak, daysCompleted: days.filter(d => d.complete).length,
        workouts: days.reduce((n, d) => n + d.workouts, 0), foods: days.reduce((n, d) => n + d.foods, 0), readings: days.reduce((n, d) => n + d.readings, 0), days },
    };
  });

export const updateClientInfo = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => id.extend({
    name: z.string().trim().min(2).max(100), lastName: z.string().trim().max(80), email: z.string().trim().email().max(255),
    phone: z.string().trim().max(30).regex(/^[0-9+()\s-]*$/), address: z.string().trim().max(200),
    country: z.string().regex(/^[A-Z]{2}$/).or(z.literal('')), goal: z.string().max(40), sex: z.string().max(20),
    birth: z.string().max(10), height: z.string().max(6), password: z.string().max(72).refine(v => v === '' || v.length >= 6, 'La contraseña debe tener al menos 6 caracteres.'),
  }).parse(i))
  .handler(async ({ context, data }) => {
    const admin = await authorize(context, data.memberId);
    const { data: u } = await admin.auth.admin.getUserById(data.memberId);
    const authPatch: Record<string, unknown> = {};
    if (u.user && u.user.email !== data.email) { authPatch['email'] = data.email; authPatch['email_confirm'] = true; }
    if (data.password) authPatch['password'] = data.password;
    if (Object.keys(authPatch).length) {
      const { error } = await admin.auth.admin.updateUserById(data.memberId, authPatch);
      if (error) throw new Error(/already|exists|registered/i.test(error.message) ? 'Ya existe un usuario con ese email.' : /password/i.test(error.message) ? 'La contraseña no es válida.' : 'No se pudo actualizar el acceso.');
    }
    const { data: p } = await admin.from('profiles').select('basics').eq('user_id', data.memberId).maybeSingle();
    const h = data.height ? Number(data.height) : null;
    const basics = { ...((p?.basics ?? {}) as Record<string, unknown>), phone: data.phone, address: data.address, lastName: data.lastName, goal: data.goal, sex: data.sex, birth: data.birth, height: h && Number.isFinite(h) ? h : null, ...(data.country ? { country: data.country } : {}) };
    const { error } = await admin.from('profiles').update({ display_name: data.name, basics, ...(data.country ? { country: data.country } : {}) }).eq('user_id', data.memberId);
    if (error) { console.error('updateClientInfo', error.message); throw new Error('No se pudo guardar el cliente.'); }
    if (data.country) await admin.from('community_memberships').update({ country: data.country }).eq('user_id', data.memberId);
    return { ok: true };
  });

export const setClientPaused = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => id.extend({ paused: z.boolean() }).parse(i))
  .handler(async ({ context, data }) => {
    const admin = await authorize(context, data.memberId);
    const { error } = await admin.auth.admin.updateUserById(data.memberId, { ban_duration: data.paused ? '876000h' : 'none' });
    if (error) { console.error('setClientPaused', error.message); throw new Error('No se pudo cambiar el estado del cliente.'); }
    return { ok: true };
  });

export const deleteClient = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => id.parse(i))
  .handler(async ({ context, data }) => {
    const admin = await authorize(context, data.memberId);
    const uid = data.memberId;
    const byUser = ['community_memberships', 'community_rewards', 'community_likes', 'body_metric_entries', 'cardio_sessions', 'program_assistant_messages', 'program_week_access', 'league_week_baselines', 'account_pins', 'support_reports'];
    const steps: [string, string][] = [['catalog_sales', 'buyer_id'], ['client_coach_attributions', 'client_id'], ['workout_coach_comments', 'member_id'], ['workout_plan_assignments', 'member_id'], ['trainer_messages', 'member_id'], ['community_comments', 'author_id'], ['community_posts', 'author_id'], ...byUser.map(t => [t, 'user_id'] as [string, string]), ['user_roles', 'user_id'], ['profiles', 'user_id']];
    for (const [table, col] of steps) {
      const { error } = await admin.from(table as any).delete().eq(col, uid);
      if (error) { console.error('deleteClient', table, error.message); throw new Error('No se pudo eliminar el cliente.'); }
    }
    const { error } = await admin.auth.admin.deleteUser(uid);
    if (error && !/not found/i.test(error.message)) { console.error('deleteClient', error.message); throw new Error('No se pudo eliminar el cliente.'); }
    return { ok: true };
  });

export const listAssignablePlans = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => id.parse(i))
  .handler(async ({ context, data }) => {
    const admin = await authorize(context, data.memberId);
    const { data: rows } = await admin.from('catalog_products').select('id,title,price_minor,currency').eq('active', true).order('title');
    return (rows ?? []).map((r: any) => ({ id: r.id as string, title: r.title as string }));
  });

export const assignClientPlan = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => id.extend({ productId: z.string().uuid(), status: z.enum(['pending', 'completed']) }).parse(i))
  .handler(async ({ context, data }) => {
    const admin = await authorize(context, data.memberId);
    const { data: prod } = await admin.from('catalog_products').select('price_minor,currency,commission_rate_bps').eq('id', data.productId).eq('active', true).maybeSingle();
    if (!prod) throw new Error('Plan no disponible.');
    const { data: m } = await admin.from('community_memberships').select('trainer_id').eq('user_id', data.memberId).maybeSingle();
    const amount = prod.price_minor ?? 0;
    const rate = prod.commission_rate_bps;
    const { error } = await admin.from('catalog_sales').insert({
      buyer_id: data.memberId, product_id: data.productId, coach_id: m?.trainer_id ?? null, quantity: 1, amount_minor: amount,
      currency: prod.currency ?? 'EUR', payment_provider: 'manual', payment_reference: `manual-${crypto.randomUUID()}`, status: data.status,
      commission_rate_bps: rate, commission_minor: rate == null ? null : Math.round(amount * rate / 10000),
      completed_at: data.status === 'completed' ? new Date().toISOString() : null,
    });
    if (error) { console.error('assignClientPlan', error.message); throw new Error('No se pudo asignar el plan.'); }
    return { ok: true };
  });

export const updateClientPlan = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => id.extend({ saleId: z.string().uuid(), status: z.enum(['pending', 'completed', 'cancelled']) }).parse(i))
  .handler(async ({ context, data }) => {
    const admin = await authorize(context, data.memberId);
    const { error } = await admin.from('catalog_sales').update({ status: data.status, completed_at: data.status === 'completed' ? new Date().toISOString() : null }).eq('id', data.saleId).eq('buyer_id', data.memberId);
    if (error) { console.error('updateClientPlan', error.message); throw new Error('No se pudo actualizar el plan.'); }
    return { ok: true };
  });
