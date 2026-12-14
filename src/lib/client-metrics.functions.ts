import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { clientMetricsSchema } from './client-metrics-schema';

export const getClientMetrics = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ memberId: z.string().uuid() }).parse(input))
  .handler(async ({ context, data }) => {
    const { data: allowed, error: authError } = await context.supabase.rpc('ces_can_edit_client_metrics', { p_member: data.memberId });
    if (authError || !allowed) throw new Error('No tienes permiso para editar este progreso.');
    const { data: entries, error } = await context.supabase.from('body_metric_entries')
      .select('id,metric,value,value2,measured_on').eq('user_id', data.memberId)
      .order('measured_on', { ascending: false }).order('created_at', { ascending: false }).limit(1000);
    if (error) throw new Error('No se pudo cargar el progreso.');
    return entries ?? [];
  });

export const saveClientMetrics = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => clientMetricsSchema.parse(input))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.rpc('ces_save_client_metrics', {
      p_member: data.memberId, p_date: data.date, p_entries: data.entries,
    });
    if (error) throw new Error('No se pudieron guardar las mediciones. Revisa tus permisos y conexión.');
    return { ok: true };
  });