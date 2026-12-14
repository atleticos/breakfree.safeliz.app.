import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpen, ImageUp, Save, Video } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAccountSettings } from './account-settings';
import { BUCKET, bundledMagazines, languageLabels, magazineLanguages, vimeoEmbed, weekResourcesOptions, type WeekResourceRow, type MagazineLanguage } from './week-resources-data';

const weeks = Array.from({ length: 10 }, (_, i) => i + 1);

export function StaffWeekResources() {
  const { t } = useAccountSettings();
  const { data: rows = [] } = useQuery(weekResourcesOptions());
  const [week, setWeek] = useState(1);
  return <div className="staff-resources">
    <div className="coach-title"><h1>{t('Recursos semanales')}</h1></div>
    <p className="coach-muted">{t('Carga y actualiza las revistas, los videos de consejo médico y las infografías de cada semana. Los socios pueden guardarlos para leer sin conexión.')}</p>
    <div className="staff-resource-weeks" role="tablist">{weeks.map(w => { const r = rows.find(x => x.week === w); const done = (Object.values(r?.medical_video_urls ?? {}).some(Boolean) ? 1 : 0) + (r?.infographic_path ? 1 : 0); return <Button key={w} role="tab" aria-selected={w === week} variant={w === week ? 'default' : 'outline'} size="sm" onClick={() => setWeek(w)}>{t('Semana')} {w} <small>{done}/2</small></Button>; })}</div>
    <WeekEditor key={week} week={week} row={rows.find(r => r.week === week)} />
  </div>;
}

function WeekEditor({ week, row }: { week: number; row?: WeekResourceRow | undefined }) {
  const { t } = useAccountSettings(); const qc = useQueryClient();
  const [videos, setVideos] = useState<Partial<Record<MagazineLanguage, string>>>(row?.medical_video_urls ?? {}); const [notes, setNotes] = useState(row?.medical_notes ?? '');
  const [busy, setBusy] = useState(''); const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => { if (!row?.infographic_path) return setPreview(null); void supabase.storage.from(BUCKET).createSignedUrl(row.infographic_path, 600).then(({ data }) => setPreview(data?.signedUrl ?? null)); }, [row?.infographic_path]);

  async function save(patch: Partial<WeekResourceRow>) {
    const { data: who } = await supabase.auth.getUser();
    const next = { week, medical_video_urls: row?.medical_video_urls ?? {}, medical_notes: row?.medical_notes ?? '', infographic_path: row?.infographic_path ?? null, magazine_paths: row?.magazine_paths ?? {}, ...patch, updated_by: who.user?.id ?? '', updated_at: new Date().toISOString() };
    const { error } = await supabase.from('program_week_resources').upsert({ ...next, magazine_paths: next.magazine_paths as Record<string, string>, medical_video_urls: next.medical_video_urls as Record<string, string> });
    if (error) throw error;
    await qc.invalidateQueries({ queryKey: ['program-week-resources'] });
  }
  async function upload(kind: 'infographic' | `magazine-${string}`, file: File) {
    setBusy(kind);
    try {
      const ext = file.name.split('.').pop()?.toLowerCase() ?? 'bin';
      const path = `week-${week}/${kind}-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
      if (error) throw error;
      if (kind === 'infographic') await save({ infographic_path: path });
      else await save({ magazine_paths: { ...(row?.magazine_paths ?? {}), [kind.slice(9)]: path } });
      toast.success(t('Recurso actualizado'));
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(''); }
  }
  const invalid = magazineLanguages.some(l => videos[l]?.trim() && !vimeoEmbed(videos[l]!));
  return <div className="staff-resource-grid">
    <article className="coach-card"><h3><Video size={18}/>{t('Consejo médico')}</h3>
      {magazineLanguages.map(l => { const v = videos[l] ?? ''; return <label key={l}>{t('Enlace de Vimeo')} · {languageLabels[l]}<Input value={v} onChange={e => setVideos({ ...videos, [l]: e.target.value })} placeholder="https://vimeo.com/123456789" />{v && !vimeoEmbed(v) && <small className="field-error">{t('El enlace no parece un video de Vimeo.')}</small>}</label>; })}
      <small className="coach-muted">{t('Cada cliente ve el video de su idioma; si falta, se muestra el de español.')}</small>
      <label>{t('Notas del consejo (opcional)')}<Textarea value={notes} maxLength={4000} onChange={e => setNotes(e.target.value)} placeholder={t('Resumen del consejo médico; el asistente del programa también lo usará.')} /></label>
      <Button disabled={busy === 'medical' || invalid} onClick={async () => { setBusy('medical'); try { await save({ medical_video_urls: Object.fromEntries(Object.entries(videos).map(([k, v]) => [k, (v ?? '').trim()]).filter(([, v]) => v)), medical_notes: notes.trim() }); toast.success(t('Consejo médico guardado')); } catch (e) { toast.error((e as Error).message); } finally { setBusy(''); } }}><Save size={16}/>{t('Guardar consejo médico')}</Button>
    </article>
    <article className="coach-card"><h3><ImageUp size={18}/>{t('Infografía resumen')}</h3>
      {preview ? <img loading="lazy" decoding="async" className="weekly-infographic" src={preview} alt={`${t('Infografía')} ${week}`} /> : <p className="coach-muted">{t('Sin infografía cargada.')}</p>}
      <label className="file-pill">{t(busy === 'infographic' ? 'Subiendo…' : preview ? 'Reemplazar foto' : 'Subir foto')}<input type="file" accept="image/png,image/jpeg,image/webp" hidden disabled={!!busy} onChange={e => { const f = e.target.files?.[0]; if (f) void upload('infographic', f); e.target.value = ''; }} /></label>
    </article>
    <article className="coach-card"><h3><BookOpen size={18}/>{t('Revista completa')}</h3>
      {magazineLanguages.map(l => { const custom = row?.magazine_paths?.[l]; return <div key={l} className="staff-magazine-row"><span><strong>{languageLabels[l]}</strong><small>{t(custom ? 'Versión actualizada por el staff' : bundledMagazines[`${week}-${l}`] ? 'Revista original' : 'Sin revista')}</small></span>
        <label className="file-pill">{t(busy === `magazine-${l}` ? 'Subiendo…' : 'Actualizar PDF')}<input type="file" accept="application/pdf" hidden disabled={!!busy} onChange={e => { const f = e.target.files?.[0]; if (f) void upload(`magazine-${l}`, f); e.target.value = ''; }} /></label></div>; })}
    </article>
  </div>;
}
