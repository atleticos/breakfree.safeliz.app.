import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

export const setClientPassword = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ memberId: z.string().uuid(), password: z.string().min(6).max(72) }).parse(input))
  .handler(async ({ context, data }) => {
    const { data: caller } = await context.supabase.from('user_roles').select('role').eq('user_id', context.userId).maybeSingle();
    if (caller?.role !== 'staff' && caller?.role !== 'admin') throw new Error('Se requiere acceso de staff.');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: target } = await supabaseAdmin.from('user_roles').select('role').eq('user_id', data.memberId).maybeSingle();
    if (target?.role === 'admin' || target?.role === 'staff') throw new Error('Solo se puede cambiar la contraseña de clientes.');
    if (caller.role !== 'admin') {
      const { data: m } = await supabaseAdmin.from('community_memberships').select('trainer_id').eq('user_id', data.memberId).maybeSingle();
      if (!m) throw new Error('Este cliente no está asignado a tu equipo.');
      const { data: sees } = await context.supabase.rpc('ces_sees_trainer', { p_trainer: m.trainer_id });
      if (!sees) throw new Error('Este cliente no está asignado a tu equipo.');
    }
    const { error } = await supabaseAdmin.auth.admin.updateUserById(data.memberId, { password: data.password });
    if (error) { console.error('setClientPassword', error.message); throw new Error('No se pudo cambiar la contraseña.'); }
    return { ok: true };
  });

export const setStaffPassword = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ memberId: z.string().uuid(), password: z.string().min(6).max(72) }).parse(input))
  .handler(async ({ context, data }) => {
    const { data: caller } = await context.supabase.from('user_roles').select('role').eq('user_id', context.userId).maybeSingle();
    if (caller?.role !== 'admin') throw new Error('Solo el gerente puede cambiar contraseñas del staff.');
    if (data.memberId === context.userId) throw new Error('Cambia tu propia contraseña desde tu perfil.');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: target } = await supabaseAdmin.from('user_roles').select('role').eq('user_id', data.memberId).maybeSingle();
    if (target?.role !== 'staff' && target?.role !== 'admin') throw new Error('Este usuario no es staff.');
    const { error } = await supabaseAdmin.auth.admin.updateUserById(data.memberId, { password: data.password });
    if (error) { console.error('setStaffPassword', error.message); throw new Error('No se pudo cambiar la contraseña.'); }
    return { ok: true };
  });
