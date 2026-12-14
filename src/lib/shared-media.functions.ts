import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

const input = z.object({
  bucket: z.enum(['exercise-images', 'program-resources']),
  paths: z.array(z.string().min(1).max(300)).min(1).max(100),
  expiresIn: z.number().int().min(60).max(3600).default(3600),
});

/** Signs shared program media for signed-in members; storage itself only lets owners and staff read these buckets. */
export const signSharedMedia = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) => input.parse(raw))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const paths = [...new Set(data.paths)];
    const allowed = new Set<string>();
    if (data.bucket === 'exercise-images') {
      const { data: rows } = await supabaseAdmin.from('coach_exercises').select('image_path').in('image_path', paths).eq('archived', false);
      rows?.forEach(r => { if (r.image_path) allowed.add(r.image_path); });
    } else {
      const { data: covers } = await supabaseAdmin.from('routine_covers').select('path').in('path', paths);
      covers?.forEach(r => allowed.add(r.path));
      const { data: weeks } = await supabaseAdmin.from('program_week_resources').select('infographic_path,magazine_paths');
      weeks?.forEach(w => {
        if (w.infographic_path) allowed.add(w.infographic_path);
        Object.values((w.magazine_paths ?? {}) as Record<string, unknown>).forEach(v => { if (typeof v === 'string') allowed.add(v); });
      });
    }
    const permitted = paths.filter(p => allowed.has(p));
    const out: Record<string, string> = {};
    if (!permitted.length) return out;
    const { data: signed } = await supabaseAdmin.storage.from(data.bucket).createSignedUrls(permitted, data.expiresIn);
    signed?.forEach(s => { if (s.path && s.signedUrl) out[s.path] = s.signedUrl; });
    return out;
  });
