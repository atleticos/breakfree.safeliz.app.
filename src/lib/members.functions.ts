import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

const schema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(6).max(72),
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(30).regex(/^[0-9+()\s-]*$/),
  address: z.string().trim().max(200),
  country: z.string().regex(/^[A-Z]{2}$/),
  role: z.enum(['cliente', 'gerente', 'administrador', 'consultor', 'asistente', 'marketing', 'comercial', 'gestor_control']),
  trainerId: z.string().uuid().optional(),
});

export const createMember = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => schema.refine(v => v.role === 'cliente' || v.phone.replace(/\D/g, '').length >= 6, { message: 'El WhatsApp es obligatorio para el staff.', path: ['phone'] }).parse(input))
  .handler(async ({ context, data }) => {
    const { data: caller } = await context.supabase.from('user_roles').select('role').eq('user_id', context.userId).maybeSingle();
    if (caller?.role !== 'staff' && caller?.role !== 'admin') throw new Error('Se requiere acceso de staff.');
    if (data.role !== 'cliente' && caller.role !== 'admin') {
      const { data: pos } = await context.supabase.rpc('ces_my_position');
      const { data: mine } = await context.supabase.from('staff_positions').select('country').eq('user_id', context.userId).maybeSingle();
      if (pos !== 'asistente' || data.role !== 'consultor' || !mine?.country || mine.country !== data.country) throw new Error('Solo el gerente puede crear este rol; el asistente solo crea consultores de su país.');
    }
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const created = await supabaseAdmin.auth.admin.createUser({ email: data.email, password: data.password, email_confirm: true, user_metadata: { display_name: data.name } });
    if (created.error || !created.data.user) {
      const msg = created.error?.message ?? '';
      console.error('createMember failed:', msg);
      if (/already|registered|exists/i.test(msg)) throw new Error('Ya existe un usuario con ese email.');
      if (/password/i.test(msg)) throw new Error('La contraseña no es válida: usa al menos 6 caracteres y evita contraseñas muy comunes.');
      throw new Error('No se pudo crear el usuario.');
    }
    const id = created.data.user.id;
    const basics = { phone: data.phone, address: data.address, country: data.country };
    const profile = await supabaseAdmin.from('profiles').upsert({ user_id: id, display_name: data.name, basics, country: data.country });
    if (profile.error) throw new Error('Usuario creado, pero no se pudo guardar el perfil.');
    const dbRole = data.role === 'cliente' || data.role === 'consultor' ? 'cliente' : data.role === 'gerente' ? 'admin' : 'staff';
    const role = await supabaseAdmin.from('user_roles').upsert({ user_id: id, role: dbRole });
    if (role.error) throw new Error('Usuario creado, pero no se pudo asignar el rol.');
    if (data.role === 'consultor') {
      const candidate = await supabaseAdmin.from('consultant_certifications').insert({ user_id: id, country: data.country, details: { name: data.name, phone: data.phone, address: data.address } });
      if (candidate.error) throw new Error('Usuario creado como participante, pero falta inscribir su certificación.');
    }
    if (data.role !== 'cliente' && data.role !== 'consultor') {
      const pos = await supabaseAdmin.from('staff_positions').upsert({ user_id: id, position: data.role, country: data.country, whatsapp: data.phone });
      if (pos.error) throw new Error(data.role === 'asistente' ? 'Ya existe un asistente de consultores en ese país.' : 'Usuario creado, pero no se pudo guardar el puesto.');
    }
    if (data.role === 'cliente' && data.trainerId && data.trainerId !== context.userId) {
      const { error } = await context.supabase.rpc('ces_assign_community', { p_member: id, p_country: data.country, p_trainer: data.trainerId });
      if (error) { console.error('assign on create failed:', error.message); throw new Error('Usuario creado, pero no se pudo asignar el consultor.'); }
    } else if (data.role === 'cliente') {
      const { data: coachPos } = await supabaseAdmin.from('staff_positions').select('country').eq('user_id', context.userId).maybeSingle();
      await supabaseAdmin.from('community_memberships').upsert({ user_id: id, country: coachPos?.country ?? data.country, trainer_id: context.userId, assigned_by: context.userId });
      await supabaseAdmin.from('client_coach_attributions').upsert({ client_id: id, coach_id: context.userId, source: 'staff_assignment' }, { onConflict: 'client_id', ignoreDuplicates: true });
    }
    return { id };
  });
