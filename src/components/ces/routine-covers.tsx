import { useRef, useState } from 'react';
import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import { ImagePlus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { signSharedMedia } from '@/lib/shared-media.functions';
import { Button } from '@/components/ui/button';
import { useAccountSettings } from './account-settings';

/** Manager-chosen routine covers, keyed `level:<id>` or `plan:<uuid>`, resolved to short-lived signed URLs. */
export const routineCoversOptions = () => queryOptions({
  queryKey: ['routine-covers'],
  staleTime: 30 * 60_000,
  queryFn: async () => {
    const { data, error } = await supabase.from('routine_covers').select('key,path');
    if (error) throw error;
    if (!data?.length) return {} as Record<string, string>;
    const signed = await signSharedMedia({ data: { bucket: 'program-resources', paths: data.map(r => r.path) } });
    const out: Record<string, string> = {};
    data.forEach((r, i) => { const u = signed[r.path]; void i; if (u) out[r.key] = u; });
    return out;
  },
});

export function useRoutineCover(key: string | undefined, fallback: string) {
  const { data } = useQuery({ ...routineCoversOptions(), enabled: !!key });
  return (key && data?.[key]) || fallback;
}

export const canManageCoversOptions = () => queryOptions({
  queryKey: ['routine-covers', 'can-manage'],
  queryFn: async () => { const { data } = await supabase.rpc('ces_sees_all'); return !!data; },
});

/** Upload button for managers; the database rejects anyone else. */
export function CoverUpload({ coverKey }: { coverKey: string }) {
  const { t } = useAccountSettings();
  const client = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  async function upload(f?: File) {
    if (!f) return; setBusy(true); setErr('');
    try {
      const { data: u } = await supabase.auth.getUser();
      const ext = (f.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
      const path = `routine-covers/${coverKey.replace(':', '-')}-${Date.now()}.${ext}`;
      const up = await supabase.storage.from('program-resources').upload(path, f, { contentType: f.type, upsert: false });
      if (up.error) throw up.error;
      const { error } = await supabase.from('routine_covers').upsert({ key: coverKey, path, updated_by: u.user!.id, updated_at: new Date().toISOString() });
      if (error) throw error;
      await client.invalidateQueries({ queryKey: ['routine-covers'] });
    } catch { setErr(t('No se pudo cambiar la portada')); } finally { setBusy(false); if (input.current) input.current.value = ''; }
  }
  return <span className="cover-upload">
    <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => input.current?.click()}><ImagePlus size={16} />{t(busy ? 'Subiendo…' : 'Cambiar portada')}</Button>
    <input ref={input} type="file" accept="image/*" hidden onChange={e => void upload(e.target.files?.[0])} />
    {err && <small role="alert">{err}</small>}
  </span>;
}
