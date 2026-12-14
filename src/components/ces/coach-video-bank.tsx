import { useState } from 'react';
import { Search, Video, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAccountSettings } from './account-settings';
import { ExerciseVideo } from './exercise-video';
import { exerciseThumb } from './exercise-catalog';
import { safeVideoUrl } from './workout-history-model';
import type { WorkoutPlan } from './plans-data';
import { matchesExerciseSearch } from './movekit-i18n';

export function CoachVideoBank({ name, url, plans, onChange, compact = false }: { name: string; url?: string | undefined; plans: WorkoutPlan[]; onChange: (url: string) => void; compact?: boolean }) {
  const { t } = useAccountSettings();
  const [draft, setDraft] = useState(url ?? '');
  const [query, setQuery] = useState('');
  const [preview, setPreview] = useState('');
  const [expanded, setExpanded] = useState(!compact);
  const entries = Array.from(new Map(plans.flatMap(plan => plan.exercises.filter(ex => safeVideoUrl(ex.videoUrl)).map(ex => [ex.name + ex.videoUrl, { ...ex, plan: plan.title }] as const))).values()).filter(ex => matchesExerciseSearch(query, [ex.name, ex.group, ex.plan, t(ex.name), t(ex.group)]));
  const valid = safeVideoUrl(draft);
  return <div className="coach-video-bank">
    {compact && (preview || url) && <ExerciseVideo key={preview || url} url={preview || url} name={name} />}
    {compact && <Button variant="outline" size="sm" onClick={() => setExpanded(!expanded)}><Video size={16}/>{t(expanded ? 'Cerrar banco de videos' : 'Reemplazar video')}</Button>}
    {expanded && <>
    <h3><Video size={18} />{t('Banco de videos')}</h3>
    <label>{t('Video del ejercicio (URL HTTPS)')}<input type="url" placeholder="https://" value={draft} onChange={e => setDraft(e.target.value)} /></label>
    {draft && !valid && <p role="alert">{t('Introduce una URL HTTPS válida.')}</p>}
    <div className="coach-video-actions">
      <Button variant="outline" disabled={!valid} onClick={() => setPreview(valid)}><Video size={16} />{t('Previsualizar video')}</Button>
      <Button disabled={!valid} onClick={() => { onChange(valid); setPreview(valid); }}>{t(url ? 'Reemplazar video' : 'Asignar video')}</Button>
      {url && <Button variant="ghost" size="icon" title={t('Quitar video')} aria-label={t('Quitar video')} onClick={() => { onChange(''); setDraft(''); setPreview(''); }}><X /></Button>}
    </div>
    <small>{t('Guarda el plan para conservar los cambios del video.')}</small>
    {!compact && (preview || url) && <ExerciseVideo key={preview || url} url={preview || url} name={name} />}
    <label className="coach-search"><Search size={16} /><input aria-label={t('Buscar videos')} placeholder={t('Buscar videos')} value={query} onChange={e => setQuery(e.target.value)} /></label>
    <div className="coach-video-grid">{entries.map(ex => <article key={ex.name + ex.videoUrl}>
      <img src={exerciseThumb(ex.name)} alt="" loading="lazy" />
      <strong>{t(ex.name)}</strong><small>{t(ex.group)} · {ex.plan}</small>
      <div><Button size="icon" variant="outline" title={t('Previsualizar video')} aria-label={`${t('Previsualizar video')} ${t(ex.name)}`} onClick={() => setPreview(ex.videoUrl ?? '')}><Video /></Button><Button size="sm" variant="outline" onClick={() => { const next = ex.videoUrl ?? ''; setDraft(next); onChange(next); setPreview(next); }}>{t('Asignar video')}</Button></div>
    </article>)}</div>
    {!entries.length && <p className="coach-muted">{t('No hay videos guardados con esta búsqueda. Añade un enlace y guarda el plan.')}</p>}
    </>}
  </div>;
}