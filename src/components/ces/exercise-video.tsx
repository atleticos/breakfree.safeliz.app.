import { useRef, useState } from 'react';
import { Maximize, Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAccountSettings } from './account-settings';
import { embedVideo, safeVideoUrl } from './workout-history-model';
import { fastVideo, videoPoster } from './movekit-media';

export function ExerciseVideo({ url, name }: { url?: string | undefined; name: string }) {
  const { t } = useAccountSettings();
  const video = useRef<HTMLVideoElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const safe = safeVideoUrl(url);
  const embed = embedVideo(url);
  if (!safe) return null;
  function command(func: string, args: number[] = []) {
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), 'https://www.youtube-nocookie.com');
  }
  async function toggle() {
    if (embed) { command(playing ? 'pauseVideo' : 'playVideo'); setPlaying(!playing); return; }
    const player = video.current;
    if (!player) return;
    if (player.paused) { try { await player.play(); } catch { setError(true); } } else player.pause();
  }
  function replay() {
    if (embed) { command('seekTo', [0]); command('playVideo'); setPlaying(true); return; }
    const player = video.current;
    if (!player) return;
    player.currentTime = 0;
    void player.play().catch(() => setError(true));
  }
  return <div ref={container} className="exercise-demonstration">
    {embed ? <iframe ref={frame} className="exercise-video" src={`${embed}?enablejsapi=1&playsinline=1`} title={t(name)} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen loading="lazy" referrerPolicy="no-referrer" /> : <video ref={video} className="exercise-video" src={fastVideo(safe)} poster={videoPoster(safe)} controls playsInline preload="auto" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onError={() => setError(true)} />}
    <div className="exercise-video-controls">
      <Button size="icon" variant="outline" title={t(playing ? 'Pausar video' : 'Reproducir video')} aria-label={t(playing ? 'Pausar video' : 'Reproducir video')} onClick={() => void toggle()}>{playing ? <Pause /> : <Play />}</Button>
      <Button size="icon" variant="outline" title={t('Repetir video')} aria-label={t('Repetir video')} onClick={replay}><RotateCcw /></Button>
      <Button size="icon" variant="outline" title={t('Ampliar video')} aria-label={t('Ampliar video')} onClick={() => { void container.current?.requestFullscreen?.().catch(() => setError(true)); }}><Maximize /></Button>
    </div>
    {error && <p role="alert">{t('No se pudo reproducir el video. Comprueba el enlace o los permisos del video.')}</p>}
  </div>;
}