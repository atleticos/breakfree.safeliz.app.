import { useState } from 'react';
import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import { Archive, ArchiveRestore, ImagePlus, Pencil, Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { signSharedMedia } from '@/lib/shared-media.functions';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useAccountSettings } from './account-settings';
import { useCES } from './provider';
import { catalogGoals, catalogGroups, catalogLevels, catalogMaterials, exerciseImage, exerciseThumb, patternForGroup, type CatalogExercise } from './exercise-catalog';

export type CoachExercise = { id: string; name: string; muscle_group: string; material: string; level: string; goal: string; instructions: string; image_path: string | null; archived: boolean; image?: string };
export const coachExercisesOptions = () => queryOptions({ queryKey: ['coach', 'exercises'], queryFn: async () => {
  const { data, error } = await supabase.from('coach_exercises').select('id,name,muscle_group,material,level,goal,instructions,image_path,archived').order('name');
  if (error) throw new Error('No se pudieron cargar los ejercicios.');
  const paths = data.map(d => d.image_path).filter((p): p is string => !!p);
  const urls: Record<string, string> = {};
  if (paths.length) Object.assign(urls, await signSharedMedia({ data: { bucket: 'exercise-images', paths } }).catch(() => ({})));
  return data.map(d => ({ ...d, image: d.image_path ? urls[d.image_path] : undefined })) as CoachExercise[];
} });
export function toCatalog(e: CoachExercise): CatalogExercise { return { id: e.id, name: e.name, group: e.muscle_group, material: e.material, level: e.level, goal: e.goal, pattern: patternForGroup(e.muscle_group), instructions: e.instructions, image: e.image ?? exerciseImage(e.name), custom: true }; }

const empty = { id: '', name: '', muscle_group: 'Piernas', material: 'Sin material', level: 'Intermedio', goal: 'Fuerza', instructions: '', image_path: null, archived: false } as CoachExercise;
export function CoachExerciseManager() {
  const { t } = useAccountSettings(); const { user } = useCES(); const client = useQueryClient();
  const { data = [] } = useQuery(coachExercisesOptions());
  const [edit, setEdit] = useState<CoachExercise | null>(null); const [file, setFile] = useState<File | null>(null); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false); const [showArchived, setShowArchived] = useState(false);
  async function save() {
    if (!edit || !user) return; const name = edit.name.trim();
    if (name.length < 2 || name.length > 80) { setMsg(t('El nombre debe tener entre 2 y 80 caracteres.')); return; }
    if (file && (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024)) { setMsg(t('Selecciona una imagen de menos de 5 MB.')); return; }
    setBusy(true); setMsg('');
    try {
      let image_path = edit.image_path;
      if (file) { const path = `${user.id}/${crypto.randomUUID()}`; const { error } = await supabase.storage.from('exercise-images').upload(path, file, { contentType: file.type }); if (error) throw error; image_path = path; }
      const row = { name, muscle_group: edit.muscle_group, material: edit.material, level: edit.level, goal: edit.goal, instructions: edit.instructions.slice(0, 2000), image_path, updated_at: new Date().toISOString() };
      const res = edit.id ? await supabase.from('coach_exercises').update(row).eq('id', edit.id) : await supabase.from('coach_exercises').insert(row);
      if (res.error) throw res.error;
      await client.invalidateQueries({ queryKey: ['coach', 'exercises'] }); setEdit(null); setFile(null);
    } catch { setMsg(t('No se pudo guardar el ejercicio.')); } finally { setBusy(false); }
  }
  async function toggleArchive(e: CoachExercise) { const { error } = await supabase.from('coach_exercises').update({ archived: !e.archived }).eq('id', e.id); if (!error) await client.invalidateQueries({ queryKey: ['coach', 'exercises'] }); }
  const list = data.filter(e => showArchived ? e.archived : !e.archived);
  const sel = (label: string, key: 'muscle_group' | 'material' | 'level' | 'goal', opts: readonly string[]) => <label>{t(label)}<select value={edit?.[key] ?? ''} onChange={ev => edit && setEdit({ ...edit, [key]: ev.target.value })}>{opts.map(o => <option key={o} value={o}>{t(o)}</option>)}</select></label>;
  return <section className="coach-card coach-own-exercises"><header>{t('Mis ejercicios')}<Button size="sm" onClick={() => { setEdit({ ...empty }); setFile(null); setMsg(''); }}><Plus size={16} />{t('Crear ejercicio')}</Button></header>
    <Button variant="ghost" size="sm" onClick={() => setShowArchived(v => !v)}>{t(showArchived ? 'Ver activos' : 'Ver archivados')}</Button>
    {list.length === 0 && <p>{t(showArchived ? 'No hay ejercicios archivados.' : 'Todavía no creaste ejercicios propios.')}</p>}
    {list.map(e => <div className="coach-ex" key={e.id}><img className="coach-ex-thumb" src={e.image ?? exerciseThumb(e.name)} alt="" loading="lazy" width={48} height={48} /><span><strong>{e.name}</strong><small>{t(e.muscle_group)} · {t(e.material)} · {t(e.level)}</small></span><Button size="icon" variant="ghost" aria-label={`${t('Editar')} ${e.name}`} onClick={() => { setEdit(e); setFile(null); setMsg(''); }}><Pencil size={16} /></Button><Button size="icon" variant="ghost" aria-label={`${t(e.archived ? 'Restaurar' : 'Archivar')} ${e.name}`} onClick={() => void toggleArchive(e)}>{e.archived ? <ArchiveRestore size={16} /> : <Archive size={16} />}</Button></div>)}
    <Dialog open={!!edit} onOpenChange={o => { if (!o) setEdit(null); }}><DialogContent className="coach-exercise-dialog"><DialogTitle>{t(edit?.id ? 'Editar ejercicio' : 'Crear ejercicio')}</DialogTitle><DialogDescription>{t('Imagen, instrucciones y material requerido.')}</DialogDescription>
      {edit && <div className="coach-exercise-form"><label>{t('Nombre')}<input maxLength={80} value={edit.name} onChange={e => setEdit({ ...edit, name: e.target.value })} /></label>
        {sel('Grupo muscular', 'muscle_group', catalogGroups)}{sel('Material', 'material', catalogMaterials)}{sel('Nivel', 'level', catalogLevels)}{sel('Objetivo', 'goal', catalogGoals)}
        <label>{t('Instrucciones')}<textarea maxLength={2000} rows={5} value={edit.instructions} onChange={e => setEdit({ ...edit, instructions: e.target.value })} /></label>
        <label className="coach-exercise-image"><ImagePlus size={18} />{t('Imagen del ejercicio')}<input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] ?? null)} /></label>
        {(file || edit.image) && <img loading="lazy" decoding="async" className="coach-exercise-preview" src={file ? URL.createObjectURL(file) : edit.image} alt="" />}
        {msg && <p role="alert">{msg}</p>}<Button disabled={busy} onClick={() => void save()}>{t(busy ? 'Guardando…' : 'Guardar ejercicio')}</Button></div>}
    </DialogContent></Dialog></section>;
}
