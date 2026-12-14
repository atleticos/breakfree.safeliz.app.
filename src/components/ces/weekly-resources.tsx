import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, CloudDownload, CloudOff, ShieldCheck, Trash2, Check, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAccountSettings } from './account-settings';
import { dailyProgramContent } from './program-content';
import { PdfReader } from './pdf-reader';
import { infographicUrl, languageLabels, magazineLanguages, magazineUrl, vimeoEmbed, medicalVideoFor, weekResourcesOptions, type MagazineLanguage } from './week-resources-data';
import { offlineKey, readOffline, removeOffline, saveOffline } from '@/lib/offline-library';
import { officialInfographic } from './week-infographics';

export type WeeklyResourceMode = 'medical' | 'summary' | 'reading';

function useOnline() {
  const [online, setOnline] = useState(true);
  useEffect(() => { setOnline(navigator.onLine); const on = () => setOnline(true); const off = () => setOnline(false); window.addEventListener('online', on); window.addEventListener('offline', off); return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); }; }, []);
  return online;
}

/** Loads a saved device copy first, falling back to the online URL. */
function useResource(key: string, remote: () => Promise<string | null>, deps: unknown[]) {
  const [saved, setSaved] = useState<Blob | null>(null); const [url, setUrl] = useState<string | null>(null); const [tick, setTick] = useState(0);
  useEffect(() => { let alive = true; setSaved(null); setUrl(null);
    void readOffline(key).then(b => { if (alive) setSaved(b); }).catch(() => undefined);
    void remote().then(u => { if (alive) setUrl(u); }).catch(() => undefined);
    return () => { alive = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tick, ...deps]);
  return { saved, url, refresh: () => setTick(v => v + 1) };
}

function OfflineToggle({ storageKey, url, saved, onChange }: { storageKey: string; url: string | null; saved: boolean; onChange: () => void }) {
  const { t } = useAccountSettings(); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  if (saved) return <Button variant="outline" size="sm" onClick={async () => { await removeOffline(storageKey); onChange(); }}><Check size={15}/>{t('Guardada sin conexión')}<Trash2 size={14}/></Button>;
  return <><Button variant="outline" size="sm" disabled={!url || busy} onClick={async () => { if (!url) return; setBusy(true); setError(''); try { await saveOffline(storageKey, url); onChange(); } catch { setError(t('No se pudo guardar. Inténtalo con conexión.')); } finally { setBusy(false); } }}><CloudDownload size={15}/>{t(busy ? 'Guardando…' : 'Guardar para leer sin conexión')}</Button>{error && <small className="coach-muted">{error}</small>}</>;
}

export function WeeklyResources({ week, mode }: { week: number; mode: WeeklyResourceMode }) {
  const { t, settings } = useAccountSettings();
  const online = useOnline();
  const { data: rows } = useQuery(weekResourcesOptions());
  const row = rows?.find(r => r.week === week);
  const [lang, setLang] = useState<MagazineLanguage>(settings.language);
  const entries = dailyProgramContent.filter(item => item.week === week);
  const magazineKey = offlineKey('magazine', week, lang);
  const magazine = useResource(magazineKey, () => magazineUrl(row, week, lang), [row?.magazine_paths?.[lang]]);
  const official = officialInfographic(week, settings.language);
  const infoKey = offlineKey('infographic', week, settings.language);
  const info = useResource(infoKey, async () => official ?? infographicUrl(row), [official, row?.infographic_path]);
  const [infoSrc, setInfoSrc] = useState<string | null>(null);
  useEffect(() => { if (info.saved) { const u = URL.createObjectURL(info.saved); setInfoSrc(u); return () => URL.revokeObjectURL(u); } setInfoSrc(info.url); return undefined; }, [info.saved, info.url]);

  if (mode === 'medical') {
    const videoUrl = medicalVideoFor(row, settings.language, week); const embed = videoUrl ? vimeoEmbed(videoUrl) : null;
    return <section className="weekly-medical"><ShieldCheck size={32}/><h2>{t('Tu salud primero')}</h2>
      {embed ? <>{online && <div className="medical-video"><iframe src={embed} title={`${t('Consejo médico')} · ${t('Semana')} ${week}`} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen /></div>}{!online && <p className="offline-note"><CloudOff size={16}/>{t('El video necesita internet. El enlace queda aquí para abrirlo en Vimeo.')}</p>}<a className="vimeo-link" href={videoUrl} target="_blank" rel="noreferrer"><ExternalLink size={16}/>{t('Ver en Vimeo')}</a></> : <p className="subtle-label">{t('El consejo médico específico de esta semana aún no está disponible.')}</p>}
      {row?.medical_notes && <p className="medical-notes">{row.medical_notes}</p>}
      <p>{t('Este programa es educativo y no sustituye una consulta médica ni un tratamiento personalizado. Consulta a un profesional de salud antes de modificar tu ejercicio o alimentación si tienes una condición médica, una lesión, estás embarazada o tomas medicación.')}</p>
    </section>;
  }

  if (mode === 'summary') return <section className="weekly-resource weekly-resource-summary infographic-only" aria-label={t('Infografía resumen de la semana')}>
    {infoSrc ? <img loading="lazy" decoding="async" className="weekly-infographic" src={infoSrc} alt={`${t('Infografía resumen de la semana')} ${week}`} onLoad={() => { if (info.url && !info.saved) void saveOffline(infoKey, info.url).catch(() => undefined); }}/> : <p className="subtle-label">{t('La infografía de esta semana aún no está disponible.')}</p>}
  </section>;

  const source = magazine.saved ?? (online ? magazine.url : null);
  return <section className="weekly-resource weekly-resource-reading" aria-label={t('Lecturas de la semana')}>
    <h2><BookOpen size={22}/>{t('Revista')} · {t('Semana')} {week}</h2><p className="weekly-resource-theme">{t(entries[0]?.theme ?? '')}</p>
    <div className="magazine-toolbar"><div className="magazine-langs" role="group" aria-label={t('Idioma de la revista')}>{magazineLanguages.map(l => <Button key={l} size="sm" variant={l === lang ? 'default' : 'outline'} aria-pressed={l === lang} onClick={() => setLang(l)}>{languageLabels[l]}</Button>)}</div>
      <OfflineToggle storageKey={magazineKey} url={magazine.url} saved={!!magazine.saved} onChange={magazine.refresh}/></div>
    {!online && !magazine.saved && <p className="offline-note"><CloudOff size={16}/>{t('Sin conexión. Guarda la revista cuando tengas internet para leerla aquí.')}</p>}
    {source ? <PdfReader source={source}/> : online && <p className="coach-muted">{t('La revista de esta semana aún no está disponible.')}</p>}
  </section>;
}
