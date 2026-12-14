import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { canManageConsultant, canChangeConsultantCountry } from './consultant-permissions';

type Ctx = { supabase: any; userId: string };

async function authorize(context: Ctx, consultantId: string) {
  const [callerResult, controllerResult, globalResult, assistantResult, countryResult] = await Promise.all([
    context.supabase.from('user_roles').select('role').eq('user_id', context.userId).maybeSingle(),
    context.supabase.rpc('ces_is_controller'),
    context.supabase.rpc('ces_sees_all'),
    context.supabase.rpc('ces_has_position', { p_user: context.userId, p_pos: 'asistente' }),
    context.supabase.rpc('ces_my_country'),
  ]);
  if ([callerResult, controllerResult, globalResult, assistantResult, countryResult].some(r => r.error)) throw new Error('No se pudieron verificar los permisos.');
  const caller = callerResult.data;
  const isController = controllerResult.data === true;
  const seesAll = globalResult.data === true;
  const isAssistant = assistantResult.data === true;
  if ((caller?.role !== 'staff' && caller?.role !== 'admin') || (!isController && !seesAll && !isAssistant)) {
    throw new Error('No tienes permiso para editar consultores.');
  }
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const [targetRoleResult, targetPositionResult] = await Promise.all([
    supabaseAdmin.from('user_roles').select('role').eq('user_id', consultantId).maybeSingle(),
    supabaseAdmin.from('staff_positions').select('position,country,extra_positions').eq('user_id', consultantId).maybeSingle(),
  ]);
  if (targetRoleResult.error || targetPositionResult.error) throw new Error('No se pudieron verificar los permisos.');
  const targetRole = targetRoleResult.data;
  const targetPosition = targetPositionResult.data;
  if (!canManageConsultant({
    callerRole: caller?.role ?? null,
    isController: !!isController,
    seesAll: !!seesAll,
    targetRole: targetRole?.role ?? null,
    targetPosition: targetPosition?.position ?? null,
    isAssistant,
    callerId: context.userId,
    targetId: consultantId,
    callerCountry: countryResult.data,
    targetCountry: targetPosition?.country ?? null,
    targetExtras: targetPosition?.extra_positions ?? [],
  })) throw new Error('Solo se pueden editar consultores.');
  return { admin: supabaseAdmin, globalAccess: isController || seesAll, country: targetPosition?.country ?? null };
}

const id = z.object({ consultantId: z.string().uuid() });

export const getConsultantInfo = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => id.parse(input))
  .handler(async ({ context, data }) => {
    const { admin, globalAccess } = await authorize(context, data.consultantId);
    const [{ data: user }, { data: profile }, { data: position }] = await Promise.all([
      admin.auth.admin.getUserById(data.consultantId),
      admin.from('profiles').select('display_name,basics,country').eq('user_id', data.consultantId).maybeSingle(),
      admin.from('staff_positions').select('country,whatsapp').eq('user_id', data.consultantId).maybeSingle(),
    ]);
    const basics = (profile?.basics ?? {}) as Record<string, unknown>;
    return {
      name: profile?.display_name ?? '',
      lastName: String(basics['lastName'] ?? ''),
      email: user.user?.email ?? '',
      phone: position?.whatsapp ?? String(basics['phone'] ?? ''),
      country: position?.country ?? profile?.country ?? '',
      canChangeCountry: globalAccess,
    };
  });

export const updateConsultantInfo = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => id.extend({
    name: z.string().trim().min(2).max(100),
    lastName: z.string().trim().max(80),
    email: z.string().trim().email().max(255),
    phone: z.string().trim().max(30).regex(/^[0-9+()\s-]*$/),
    country: z.string().regex(/^[A-Z]{2}$/).or(z.literal('')),
    password: z.string().max(72).refine(value => value === '' || value.length >= 6, 'La contraseña debe tener al menos 6 caracteres.'),
  }).parse(input))
  .handler(async ({ context, data }) => {
    const { admin, globalAccess, country } = await authorize(context, data.consultantId);
    if (!canChangeConsultantCountry(globalAccess, country, data.country)) throw new Error('Solo puedes gestionar consultores de tu país; no puedes cambiar su país.');
    const { data: user } = await admin.auth.admin.getUserById(data.consultantId);
    const authPatch: Record<string, unknown> = {};
    if (user.user && user.user.email !== data.email) {
      authPatch['email'] = data.email;
      authPatch['email_confirm'] = true;
    }
    if (data.password) authPatch['password'] = data.password;
    if (Object.keys(authPatch).length) {
      const { error } = await admin.auth.admin.updateUserById(data.consultantId, authPatch);
      if (error) throw new Error(/already|exists|registered/i.test(error.message) ? 'Ya existe un usuario con ese email.' : 'No se pudo actualizar el acceso.');
    }
    const { data: profile } = await admin.from('profiles').select('basics').eq('user_id', data.consultantId).maybeSingle();
    const basics = {
      ...((profile?.basics ?? {}) as Record<string, unknown>),
      lastName: data.lastName,
      phone: data.phone,
      ...(data.country ? { country: data.country } : {}),
    };
    const [{ error: profileError }, { error: positionError }] = await Promise.all([
      admin.from('profiles').update({ display_name: data.name, basics, country: data.country || null }).eq('user_id', data.consultantId),
      admin.from('staff_positions').update({ whatsapp: data.phone || null, country: data.country || null, updated_at: new Date().toISOString() }).eq('user_id', data.consultantId).eq('position', 'consultor'),
    ]);
    if (profileError || positionError) {
      console.error('updateConsultantInfo', profileError?.message ?? positionError?.message);
      throw new Error('No se pudo guardar el consultor.');
    }
    return { ok: true };
  });
