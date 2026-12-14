import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, Check, ListChecks, Pause, Play, Video, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAccountSettings } from './account-settings';
import { WorkoutSession, type SessionExercise } from './workout-session';
import { exerciseImage } from './exercise-catalog';
import { safeVideoUrl, embedVideo, logStats } from './workout-history-model';
import { preloadQueue } from './video-preload';
import { fastVideo, videoPoster } from './movekit-media';
import { useCES } from './provider';
import { GoldMedal } from './gold-medal';
import { WorkoutShareCard } from './workout-share-card';
import { playCountdownBeep } from './celebration-sound';
import trainingImg from '@/assets/training.webp';
import type { Progress } from './model';
import { useRoutineCover } from './routine-covers';
import { sideLabel, mirrorClass } from './side-label';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { createPortal } from 'react-dom';
import { workoutRewardPatch, WORKOUT_XP } from './workout-rewards';

/** Consecutive program days (ending at the latest active one) with any completed activity or finished workout. */
function streakOf(p: Progress) {
  const active = new Set(Object.entries(p.days ?? {}).filter(([, d]) => d.completed?.length || Object.values(d.workoutLogs ?? {}).some(l => l.completedAt || Object.values(l.sets).some(r => r.done))).map(([k]) => k));
  const nums = [...active].map(k => { const m = /^w(\d+)-d(\d+)$/.exec(k); return m ? (Number(m[1]) - 1) * 7 + Number(m[2]) : 0; }).filter(Boolean).sort((a, b) => b - a);
  let n = 0; for (let i = 0; i < nums.length && nums[i] === (nums[0] ?? 0) - i; i++) n++;
  return n;
}

/** Buffers the next exercise clips off-screen so opening a video never waits on a download. */
function VideoPreloader({ urls }: { urls: string[] }) {
  if (!urls.length) return null;
  return <div className="video-preload-layer" aria-hidden="true">
    {urls.map(url => <video key={url} src={url} preload="auto" muted playsInline />)}
  </div>;
}

type Mode = 'lobby' | 'check' | 'videos';
/** Pre-session lobby: the member chooses options, then starts either set-by-set tracking or a continuous video playlist. */
export function WorkoutLauncher({ title, logId, exercises, options, cover, level, coverKey, material }: { title: string; logId: string; exercises: SessionExercise[]; options?: ReactNode; cover?: string | undefined; level?: string | undefined; coverKey?: string | undefined; material?: string | undefined }) {
  const { t } = useAccountSettings();
  const { progress, update } = useCES();
  const [mode, setMode] = useState<Mode>('lobby');
  const [finish, setFinish] = useState<'share' | null>(null);
  const bg = useRoutineCover(coverKey, cover ?? trainingImg);
  const [preview, setPreview] = useState<SessionExercise | null>(null);
  const streak = streakOf(progress);
  const playlist = exercises.filter(e => safeVideoUrl(e.videoUrl) && !embedVideo(e.videoUrl));
  const minutes = Math.max(1, Math.round(exercises.reduce((a, e) => a + (e.sets ?? 3) * (((e.mode === 'time' ? e.time : (e.reps || 12) * 3) || 30) + e.rest), 0) / 60));
  const kcalEstimate = Math.round(minutes * 6);
  const log = progress.workoutLogs?.[logId];
  const done = log ? logStats(log) : { sets: 0, calories: 0 };
  const doneExercises = exercises.filter((e, i) => Array.from({ length: e.sets ?? 3 }, (_, s) => log?.sets[`${i}-${s + 1}`]?.done).some(Boolean)).length;
  const totalSets = exercises.reduce((a, e) => a + (e.sets ?? 3), 0);
  /** Toggles one set from the lobby list, sharing the same log, rewards and gold medal as set-by-set tracking. */
  function toggleSet(i: number, s: number) {
    const key = `${i}-${s}`; const ex = exercises[i]!;
    const prev = log?.sets[key] ?? { kg: ex.kg ?? 0, reps: ex.mode === 'time' ? 0 : ex.reps ?? 12, time: ex.mode === 'time' ? ex.time ?? 30 : ex.time ?? 0, done: false };
    const sets = { ...log?.sets, [key]: { ...prev, done: !prev.done } };
    const counts = exercises.map((e, ix) => log?.counts?.[ix] ?? (e.sets ?? 3));
    const doneKeys = Object.entries(sets).filter(([k, r]) => r.done && Number(k.split('-')[1]) <= (counts[Number(k.split('-')[0])] ?? 3)).map(([k]) => k);
    const complete = doneKeys.length >= counts.reduce((a, b) => a + b, 0); saveSets(sets, counts, complete);
  }
  /** Writes the shared log; a completed routine earns its reward once (daily cap in workout-rewards). */
  function saveSets(sets: Record<string, NonNullable<typeof log>['sets'][string]>, counts: number[], complete: boolean) {
    const prize = complete && !log?.rewarded ? workoutRewardPatch(progress) : {};
    const doneKeys = Object.entries(sets).filter(([k, r]) => r.done && Number(k.split('-')[1]) <= (counts[Number(k.split('-')[0])] ?? 3)).map(([k]) => k);
    update({ completed: doneKeys, routine: 'full', workoutLogs: { ...progress.workoutLogs, [logId]: { ...log, title, exercises: exercises.map(e => ({ name: e.name, mode: e.mode ?? 'reps' })), bodyWeight: progress.weight, updatedAt: new Date().toISOString(), sets, counts, completedAt: complete ? (log?.completedAt || new Date().toISOString()) : '', rewarded: !!log?.rewarded || 'xp' in prize } }, ...prize });
  }
  /** «Terminar entrenamiento» / «Resumen»: marks every set done, credits the routine and opens the share card. */
  function finishWorkout() {
    const counts = exercises.map((e, ix) => log?.counts?.[ix] ?? (e.sets ?? 3));
    const sets = { ...log?.sets };
    exercises.forEach((ex, i) => { for (let s = 1; s <= (counts[i] ?? 3); s++) { const k = `${i}-${s}`; sets[k] = { ...(sets[k] ?? { kg: ex.kg ?? 0, reps: ex.mode === 'time' ? 0 : ex.reps ?? 12, time: ex.mode === 'time' ? ex.time ?? 30 : ex.time ?? 0 }), done: true }; } });
    saveSets(sets, counts, true);
    setFinish('share');
  }
  const gained = log?.rewarded ? WORKOUT_XP : 0;
  const finishLayer = <>
    {finish === 'share' && typeof document !== 'undefined' && createPortal(<WorkoutShareCard defaultBg={bg} onClose={() => setFinish(null)} stats={{ title, minutes, kcal: done.calories || kcalEstimate, exercises: doneExercises || exercises.length, sets: done.sets || totalSets, xp: gained, streak }} />, document.body)}
  </>;
  if (mode === 'check') return <div className="workout-launcher has-finish-bar"><WorkoutSession title={title} logId={logId} exercises={exercises} />
    <div className="workout-finish-bar"><Button size="lg" onClick={finishWorkout}><Check />{t('Terminar entrenamiento')} · {doneExercises}/{exercises.length}</Button></div>{finishLayer}</div>;
  if (mode === 'videos') return <><VideoPlaylist title={title} logId={logId} all={exercises} exercises={playlist} onBack={() => setMode('lobby')} onTrack={() => setMode('check')} onFinish={() => { setMode('lobby'); finishWorkout(); }} />{finishLayer}</>;
  return <div className="workout-launcher has-finish-bar">
    <div className="workout-hero">
      <img loading="eager" fetchPriority="high" decoding="async" src={bg} alt="" width={1024} height={640} />
      <div className="workout-hero-text">
        <h3>{t(title)}</h3>
        <div className="workout-hero-stats"><span>⏱ {minutes} min</span><span>🔥 ≈{kcalEstimate} kcal</span><span>⚡ +150 XP</span><span>🏆 {streak} {t('días de racha')}</span>{level && <span>📶 {t('Nivel')} {t(level)}</span>}{material && <span>🏋️ {material}</span>}</div>
      </div>
      <Button className="workout-hero-play" size="icon" disabled={!playlist.length} aria-label={t('Ver videos de corrido')} onClick={() => setMode('videos')}><Play fill="currentColor" /></Button>
    </div>
    {options}
    <p className="workout-launcher-meta">{exercises.length} {t('ejercicios')} · ≈ {minutes} min</p>
    <ol className="workout-launcher-help">
      <li><span className="workout-help-icon"><Play size={12} fill="currentColor" /></span><span>{t('Si quieres hacer la rutina viendo el video, pulsa Play.')}</span></li>
      <li><span className="workout-help-icon"><ListChecks size={14} /></span><span>{t('Si prefieres ir marcando a mano, toca cada serie a medida que la haces para tildarla como hecha.')}</span></li>
      <li><span className="workout-help-icon"><Video size={14} /></span><span>{t('Toca el dibujo de un ejercicio para ver su video.')}</span></li>
    </ol>
    <ol className="workout-launcher-list">{exercises.map((e, i) => <li key={`${i}-${e.name}`}><div className="workout-exercise-row"><button type="button" className="workout-exercise-thumb" onClick={() => setPreview(e)} aria-label={`${t('Ver video de')} ${t(e.name)}`}>{e.videoUrl?(videoPoster(e.videoUrl)?<img className={mirrorClass(e).trim() || undefined} src={videoPoster(e.videoUrl)} alt="" width={44} height={44} loading="lazy" decoding="async"/>:<video className={mirrorClass(e).trim() || undefined} src={`${e.videoUrl}#t=0.5`} muted playsInline preload="metadata" width={44} height={44} aria-hidden="true"/>):null}<Play size={12} fill="currentColor" /></button><button type="button" className="workout-exercise-open" onClick={() => setMode('check')} aria-label={`${t('Marcar series de')} ${t(e.name)}`}><span>{t(e.name)}{sideLabel(e, t)}</span><small>{e.sets ?? 3} × {e.mode === 'time' ? `${e.time}s` : e.reps}</small></button></div>
      <div className="workout-set-chips">{Array.from({ length: log?.counts?.[i] ?? (e.sets ?? 3) }, (_, s) => { const d = !!log?.sets[`${i}-${s + 1}`]?.done; return <button key={s} type="button" className={`workout-set-chip${d ? ' done' : ''}`} aria-pressed={d} aria-label={`${t(d ? 'Desmarcar serie' : 'Completar serie')} ${t(e.name)} ${s + 1}`} onClick={() => toggleSet(i, s + 1)}>{d ? <GoldMedal kind="strength" /> : null}<span>{e.mode === 'time' ? `${e.time || 30}s` : `${e.reps}`}</span></button>; })}</div></li>)}</ol>
    <div className="workout-finish-bar"><Button size="lg" onClick={finishWorkout}>{t('Resumen del entrenamiento')}</Button></div>
    <Dialog open={!!preview} onOpenChange={o => { if (!o) setPreview(null); }}><DialogContent className="exercise-preview-dialog" aria-describedby={undefined}><DialogTitle>{preview ? `${t(preview.name)}${sideLabel(preview, t)}` : ''}</DialogTitle>{preview && (safeVideoUrl(preview.videoUrl) && !embedVideo(preview.videoUrl) ? <video className={mirrorClass(preview).trim() || undefined} src={fastVideo(safeVideoUrl(preview.videoUrl))} poster={videoPoster(preview.videoUrl)} autoPlay muted loop playsInline controls /> : <><img loading="lazy" decoding="async" src={exerciseImage(preview.name, preview.videoUrl)} alt="" /><p className="coach-muted">{t('Este ejercicio todavía no tiene video.')}</p></>)}</DialogContent></Dialog>
    <VideoPreloader urls={preloadQueue(playlist, 0, 0)} />
    {finishLayer}
  </div>;
}

type Phase = 'ready' | 'work' | 'rest' | 'done';
/** Fullscreen guided player: get-ready countdown, timed set with looping video, rest countdown, then next set or exercise. */
function VideoPlaylist({ title, logId, all, exercises, onBack, onTrack, onFinish }: { title: string; logId: string; all: SessionExercise[]; exercises: SessionExercise[]; onBack: () => void; onTrack: () => void; onFinish: () => void }) {
  const { t } = useAccountSettings();
  const { progress, update } = useCES();
  const [index, setIndex] = useState(0);
  const [set, setSet] = useState(1);
  const [phase, setPhase] = useState<Phase>('ready');
  const [left, setLeft] = useState(3);
  const [paused, setPaused] = useState(false);
  // Reps follow the video: each full loop of the demo clip counts as one repetition.
  const videoRef = useRef<HTMLVideoElement>(null); const lastT = useRef(0);
  const [repsLeft, setRepsLeft] = useState(0); const [videoOk, setVideoOk] = useState(false);
  const current = exercises[index];
  const repWork = phase === 'work' && current?.mode !== 'time';
  const synced = repWork && videoOk;
  const sets = Math.max(1, current?.sets ?? 3);
  const workSeconds = current ? (current.mode === 'time' ? current.time || 30 : (current.reps || 12) * 3) : 30;
  const restSeconds = current?.rest ?? 30;
  const total = phase === 'ready' ? 3 : phase === 'rest' ? restSeconds : workSeconds;
  useEffect(() => { document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = ''; }; }, []);
  function start(next: Phase, i = index) {
    const ex = exercises[i];
    const secs = next === 'ready' ? 3 : next === 'rest' ? (ex?.rest ?? 30) : ex ? (ex.mode === 'time' ? ex.time || 30 : (ex.reps || 12) * 3) : 30;
    setPhase(next); setLeft(secs);
    if (next === 'work' && ex?.mode !== 'time') { setRepsLeft(ex?.reps || 12); lastT.current = 0; const v = videoRef.current; if (v) { try { v.currentTime = 0; } catch { /* not seekable yet */ } } }
  }
  function onTime() {
    const v = videoRef.current; if (!v || !synced || paused) return;
    if (v.currentTime + 0.25 < lastT.current) setRepsLeft(n => n - 1);
    lastT.current = v.currentTime;
  }
  useEffect(() => { if (synced && repsLeft <= 0) { navigator.vibrate?.(120); advance(); } }, [synced, repsLeft]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const v = videoRef.current; if (!v) return; if (paused) v.pause(); else void v.play().catch(() => {}); }, [paused, phase, index]);
  /** Marks the finished set in the shared workout log so the gold medal appears in set-by-set tracking. */
  function markSet() {
    const i = all.indexOf(current!); if (i < 0) return;
    const log = progress.workoutLogs?.[logId];
    const key = `${i}-${set}`; if (log?.sets[key]?.done) return;
    const ex = current!;
    const sets = { ...log?.sets, [key]: { ...(log?.sets[key] ?? { kg: ex.kg ?? 0, reps: ex.mode === 'time' ? 0 : ex.reps ?? 12, time: ex.mode === 'time' ? ex.time ?? 30 : ex.time ?? 0 }), done: true } };
    const counts = all.map((e, ix) => log?.counts?.[ix] ?? (e.sets ?? 3));
    const total = counts.reduce((a, b) => a + b, 0);
    const doneKeys = Object.entries(sets).filter(([k, r]) => r.done && Number(k.split('-')[1]) <= (counts[Number(k.split('-')[0])] ?? 3)).map(([k]) => k);
    const complete = doneKeys.length >= total; const prize = complete && !log?.rewarded ? workoutRewardPatch(progress) : {};
    update({ completed: doneKeys, routine: 'full', workoutLogs: { ...progress.workoutLogs, [logId]: { ...log, title, exercises: all.map(e => ({ name: e.name, mode: e.mode ?? 'reps' })), bodyWeight: progress.weight, updatedAt: new Date().toISOString(), sets, counts, completedAt: complete ? (log?.completedAt ?? new Date().toISOString()) : '', rewarded: !!log?.rewarded || 'xp' in prize } }, ...prize });
  }
  function advance() {
    if (phase === 'ready') return start('work');
    if (phase === 'work') {
      markSet();
      const last = set >= sets && index >= exercises.length - 1;
      if (last) return setPhase('done');
      if (restSeconds > 0) return start('rest');
    }
    if (set < sets) { setSet(set + 1); start('work'); }
    else if (index < exercises.length - 1) { setIndex(index + 1); setSet(1); start('ready', index + 1); }
    else setPhase('done');
  }
  useEffect(() => {
    if (paused || phase === 'done' || synced) return;
    if (left <= 0) { navigator.vibrate?.(120); advance(); return; }
    if (left <= 5 && (phase === 'work' || phase === 'rest' || phase === 'ready')) playCountdownBeep(left === 1);
    const id = setTimeout(() => setLeft(l => l - 1), 1000);
    return () => clearTimeout(id);
  });
  function jump(n: number) { const i = Math.max(0, Math.min(exercises.length - 1, n)); setIndex(i); setSet(1); start('ready', i); }
  if (!current) return null;
  const label = phase === 'ready' ? t('Prepárate') : phase === 'rest' ? t('A continuación') : phase === 'done' ? t('¡Entrenamiento terminado!') : t('¡Vamos!');
  const r = 88, c = 2 * Math.PI * r, frac = synced ? repsLeft / Math.max(1, current.reps || 12) : total ? left / total : 0;
  // Rests count as their own steps in the progress counter.
  const stepsOf = (e: SessionExercise) => { const s = Math.max(1, e.sets ?? 3); return s + (e.rest > 0 ? s : 0); };
  const totalSteps = exercises.reduce((a, e, i) => a + stepsOf(e) - (i === exercises.length - 1 && e.rest > 0 ? 1 : 0), 0);
  const step = exercises.slice(0, index).reduce((a, e) => a + stepsOf(e), 0) + (current.rest > 0 ? (set - 1) * 2 : set - 1) + (phase === 'rest' ? 2 : 1);
  const nextEx = set < sets ? current : exercises[index + 1] ?? current;
  return <div className={`video-player-full phase-${phase}`} role="dialog" aria-modal="true" aria-label={t(current.name)}>
    <header><button type="button" className="video-player-back" aria-label={t('Volver')} onClick={onBack}><ArrowLeft size={24} strokeWidth={2.25} /></button><div><small>{label}</small><strong>{phase === 'rest' ? `${t(nextEx.name)}${sideLabel(nextEx, t)}` : `${t(current.name)}${sideLabel(current, t)}`}</strong></div><span>{Math.min(step, totalSteps)}/{totalSteps}</span></header>
    {phase === 'done' ? <div className="video-player-done"><h3>{label}</h3><Button size="lg" onClick={onFinish}><Check />{t('Terminar entrenamiento')}</Button><Button size="lg" variant="outline" onClick={onTrack}><ListChecks />{t('Registrar series')}</Button><Button variant="outline" onClick={onBack}>{t('Volver')}</Button></div> : <>
      {phase === 'rest' && <div className="video-player-rest"><span>{t('Descanso')}</span><small>{set < sets ? set + 1 : 1}/{set < sets ? sets : Math.max(1, exercises[index + 1]?.sets ?? 3)}</small></div>}
      {(() => { const stage = phase === 'rest' ? (set < sets ? current : exercises[index + 1] ?? current) : current; const src = fastVideo(safeVideoUrl(stage.videoUrl)); return <>
        <div className="video-player-stage">
          
          <video key={src} ref={videoRef} className={`video-player-media${mirrorClass(stage)}`} src={src} poster={videoPoster(stage.videoUrl)} autoPlay muted loop playsInline preload="auto" onLoadStart={() => setVideoOk(false)} onCanPlay={e => { const el = e.currentTarget; el.muted = true; if (el.paused) void el.play().catch(() => undefined); }} onClick={e => { void e.currentTarget.play().catch(() => undefined); }} onPlaying={() => setVideoOk(true)} onError={() => setVideoOk(false)} onTimeUpdate={onTime} />
        </div>
        <VideoPreloader urls={preloadQueue(exercises, index, 2)} />
      </>; })()}
      <div className="video-player-stats"><div><strong>{set}/{sets}</strong><small>{t('Series')}</small></div><div><strong>{current.mode === 'time' ? `${current.time || 30}` : current.reps}</strong><small>{t(current.mode === 'time' ? 'Segundos' : 'Reps')}</small></div></div>
      <div className="video-player-ring" aria-live="polite">
        <svg viewBox="0 0 200 200"><circle cx="100" cy="100" r={r} className="track" /><circle cx="100" cy="100" r={r} className="fill" strokeDasharray={c} strokeDashoffset={c * (1 - frac)} /></svg>
        {phase === 'work' && current.mode !== 'time'
          ? <span className="video-player-count">{synced ? Math.max(0, repsLeft) : Math.max(0, Math.ceil(left / 3))}<small>{t('Reps')}</small></span>
          : <span className="video-player-count">{left}<small>{t('Segundos')}</small></span>}
      </div>
      <div className="video-player-actions">
        <Button variant="outline" size="icon" aria-label={t(paused ? 'Reanudar' : 'Pausar')} onClick={() => setPaused(!paused)}>{paused ? <Play /> : <Pause />}</Button>
        <Button onClick={advance}><Check />{t('Siguiente')}</Button>
        <Button variant="outline" size="icon" aria-label={t('Salir')} onClick={onBack}><X /></Button>
      </div>
    </>}
  </div>;
}
