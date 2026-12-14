import { useEffect, useRef, useState } from 'react';
import { MapPin, Pause, Play, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { useAccountSettings } from './account-settings';
import { useCES } from './provider';
import { workoutRewardPatch } from './workout-rewards';
import { StoryShare } from './story-share';

type Pt = { lat: number; lng: number; alt: number | null; t: number };
function haversine(a: Pt, b: Pt) { const R = 6371000, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lng - a.lng) * r; const h = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
const fmt = (s: number) => `${Math.floor(s / 3600) ? Math.floor(s / 3600) + ':' : ''}${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
export function cardioCalories(distanceM: number, seconds: number, weightKg: number) { if (!seconds) return 0; const kmh = distanceM / 1000 / (seconds / 3600); const met = Math.max(2.5, Math.min(12, kmh)); return Math.round(met * weightKg * seconds / 3600); }

export function CardioTracker() {
  const { t } = useAccountSettings(); const { progress, update, activeDay, user } = useCES();
  const [open, setOpen] = useState(false); const [state, setState] = useState<'idle' | 'running' | 'paused' | 'done'>('idle');
  const [pts, setPts] = useState<Pt[]>([]); const [elapsed, setElapsed] = useState(0); const [error, setError] = useState(''); const [saved, setSaved] = useState('');
  const watch = useRef<number | null>(null); const started = useRef<string>('');
  const search = useSearch({ strict: false }) as { action?: string }; const navigate = useNavigate();
  useEffect(() => { if (state !== 'running') return; const id = setInterval(() => setElapsed(e => e + 1), 1000); return () => clearInterval(id); }, [state]);
  useEffect(() => () => { if (watch.current !== null) navigator.geolocation.clearWatch(watch.current); }, []);
  useEffect(() => { if (search.action !== 'cardio') return; setOpen(true); void navigate({ to: '/cliente/entrenamiento', replace: true }); }, [search.action, navigate]);
  useEffect(() => { const openCardio = () => setOpen(true); window.addEventListener('breakfree:cardio', openCardio); return () => window.removeEventListener('breakfree:cardio', openCardio); }, []);
  const distance = pts.reduce((d, p, i) => i ? d + haversine(pts[i - 1]!, p) : 0, 0);
  const gain = pts.reduce((g, p, i) => { const a = pts[i - 1]?.alt; return i && a != null && p.alt != null && p.alt > a ? g + p.alt - a : g; }, 0);
  const kcal = cardioCalories(distance, elapsed, progress.weight || 70);
  const pace = distance > 50 ? elapsed / (distance / 1000) : 0;
  function startWatch() {
    if (!navigator.geolocation) { setError(t('Tu dispositivo no tiene GPS disponible.')); return; }
    watch.current = navigator.geolocation.watchPosition(p => { if (p.coords.accuracy > 50) return; setPts(list => [...list, { lat: p.coords.latitude, lng: p.coords.longitude, alt: p.coords.altitude, t: p.timestamp }]); }, e => setError(e.code === 1 ? t('Activa el permiso de ubicación para trackear tu recorrido.') : t('No se pudo leer el GPS.')), { enableHighAccuracy: true, maximumAge: 2000 });
  }
  function stopWatch() { if (watch.current !== null) navigator.geolocation.clearWatch(watch.current); watch.current = null; }
  function start() { setError(''); if (state === 'idle') { setPts([]); setElapsed(0); started.current = new Date().toISOString(); } startWatch(); setState('running'); }
  function pause() { stopWatch(); setState('paused'); }
  async function finish() {
    stopWatch(); setState('done'); setSaved('');
    const logId = `cardio-${Date.now()}`; 
    update({ workoutLogs: { ...progress.workoutLogs, [logId]: { title: 'Cardio', exercises: [{ name: 'Cardio', mode: 'time' }], sets: { '0-1': { kg: 0, reps: 0, time: elapsed, done: true } }, counts: [1], bodyWeight: progress.weight, updatedAt: new Date().toISOString(), completedAt: new Date().toISOString() } }, ...workoutRewardPatch(progress) });
    if (!user) return;
    const { error: e } = await supabase.from('cardio_sessions').insert({ user_id: user.id, day_key: activeDay ?? null, started_at: started.current, duration_s: elapsed, distance_m: Math.round(distance), elevation_gain_m: Math.round(gain), calories: kcal, route: pts.map(p => [p.lat, p.lng]) });
    setSaved(e ? t('No se pudo guardar la sesión. Revisa tu conexión.') : t('Sesión guardada'));
  }
  const route = pts.map(p => [p.lat, p.lng] as [number, number]);
  const lats = route.map(p => p[0]), lngs = route.map(p => p[1]);
  const box: [number, number, number, number] | null = route.length > 1 ? [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)] : null;
  const path = box ? route.map(([la, lo], i) => `${i ? 'L' : 'M'}${((lo - box[2]) / Math.max(box[3] - box[2], 1e-6) * 280 + 10).toFixed(1)},${(170 - (la - box[0]) / Math.max(box[1] - box[0], 1e-6) * 160).toFixed(1)}`).join(' ') : '';
  return <>
    <Button className="cardio-trigger" onClick={() => setOpen(true)}><MapPin />{t('Trackear cardio')}</Button>
    <Dialog open={open} onOpenChange={v => { if (!v && state === 'running') return; setOpen(v); if (!v && state === 'done') setState('idle'); }}>
      <DialogContent className="cardio-dialog"><DialogTitle>{t('Trackear cardio')}</DialogTitle><DialogDescription>{t('Usamos el GPS de tu móvil. Mantén la app abierta durante el recorrido.')}</DialogDescription>
        {state !== 'done' ? <>
          <svg className="cardio-map" viewBox="0 0 300 180" role="img" aria-label={t('Recorrido')}>{path ? <path d={path} /> : <text x="150" y="95" textAnchor="middle">{t(state === 'idle' ? 'Pulsa iniciar' : 'Buscando señal GPS…')}</text>}</svg>
          <div className="cardio-stats">
            <div><strong>{fmt(elapsed)}</strong><span>{t('Tiempo')}</span></div>
            <div><strong>{(distance / 1000).toFixed(2)} km</strong><span>{t('Distancia')}</span></div>
            <div><strong>{pace ? `${Math.floor(pace / 60)}:${String(Math.round(pace % 60)).padStart(2, '0')}` : '--:--'} /km</strong><span>{t('Ritmo')}</span></div>
            <div><strong>≈{kcal}</strong><span>kcal</span></div>
            <div><strong>{Math.round(gain)} m</strong><span>{t('Desnivel +')}</span></div>
          </div>
          {error && <p role="alert">{error}</p>}
          <div className="workout-finish-actions">
            {state === 'running' ? <Button variant="outline" onClick={pause}><Pause />{t('Pausar')}</Button> : <Button onClick={start}><Play />{t(state === 'paused' ? 'Reanudar' : 'Iniciar')}</Button>}
            {state !== 'idle' && <Button variant="outline" onClick={() => void finish()}><Square />{t('Finalizar entrenamiento')}</Button>}
          </div>
        </> : <>
          {saved && <p role="status">{saved}</p>}
          <StoryShare title="Cardio" route={route} stats={[{ label: 'Tiempo', value: fmt(elapsed) }, { label: 'Distancia', value: `${(distance / 1000).toFixed(2)} km` }, { label: 'kcal estimadas', value: `≈${kcal}` }, { label: 'Fecha', value: new Date().toLocaleDateString() }]} />
        </>}
      </DialogContent>
    </Dialog>
  </>;
}
