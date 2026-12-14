import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Camera, Download, ImagePlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useAccountSettings } from './account-settings';
import logo from '@/assets/break-free-logo.png.asset.json';
import trophy from '@/assets/medals/medal-trophy.png';
import lightning from '@/assets/medals/medal-lightning.png';

export type ShareStats = { title: string; minutes: number; kcal: number; exercises: number; sets: number; xp: number; streak: number };
type Key = 'streak' | 'xp' | 'minutes' | 'kcal' | 'exercises';
const W = 1080, H = 1920;

function load(src: string) { return new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = no; i.src = src; }); }
function cover(ctx: CanvasRenderingContext2D, img: HTMLImageElement) {
  const s = Math.max(W / img.width, H / img.height), w = img.width * s, h = img.height * s;
  ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
}

/** Instagram-story (1080×1920) summary rendered on a canvas; the member can swap the background for their own photo or a selfie. */
export function WorkoutShareCard({ stats, defaultBg, onClose }: { stats: ShareStats; defaultBg: string; onClose: () => void }) {
  const { t } = useAccountSettings();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [bg, setBg] = useState(defaultBg);
  const [show, setShow] = useState<Record<Key, boolean>>({ streak: true, xp: true, minutes: true, kcal: true, exercises: true });
  const [blob, setBlob] = useState<Blob | null>(null);
  const labels: Record<Key, [string, string]> = {
    streak: [`${stats.streak}`, t('Días de racha')], xp: [`+${stats.xp}`, 'XP'], minutes: [`${stats.minutes}`, 'min'],
    kcal: [`≈${stats.kcal}`, 'kcal'], exercises: [`${stats.exercises}`, t('ejercicios')],
  };

  useEffect(() => { document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = ''; }; }, []);
  useEffect(() => {
    let alive = true;
    (async () => {
      const c = canvas.current; const ctx = c?.getContext('2d'); if (!c || !ctx) return;
      ctx.fillStyle = '#0b2540'; ctx.fillRect(0, 0, W, H);
      try { cover(ctx, await load(bg)); } catch { /* keep solid background */ }
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, 'rgba(5,20,40,.55)'); g.addColorStop(.35, 'rgba(5,20,40,.05)'); g.addColorStop(.6, 'rgba(5,20,40,.35)'); g.addColorStop(1, 'rgba(5,20,40,.9)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      try { const l = await load(logo.url); const lw = 360, lh = lw * l.height / l.width; ctx.drawImage(l, (W - lw) / 2, 90, lw, lh); } catch { /* logo optional */ }
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
      // Medals stacked on the center axis, each with its description underneath.
      const [light, tro] = await Promise.all([load(lightning).catch(() => null), load(trophy).catch(() => null)]);
      const groups = [
        show.xp && { img: light, value: labels.xp[0] + ' XP', label: t('Puntos ganados') },
        show.streak && { img: tro, value: labels.streak[0], label: labels.streak[1] },
      ].filter(Boolean) as { img: HTMLImageElement | null; value: string; label: string }[];
      const mw = 200;
      let gy = groups.length === 2 ? 820 : 1060;
      groups.forEach(gr => {
        if (gr.img) ctx.drawImage(gr.img, (W - mw) / 2, gy, mw, mw);
        ctx.fillStyle = '#fff'; ctx.font = '800 66px system-ui, sans-serif';
        ctx.fillText(gr.value, W / 2, gy + mw + 66, W - 120);
        ctx.fillStyle = 'rgba(255,255,255,.82)'; ctx.font = '600 34px system-ui, sans-serif';
        ctx.fillText(gr.label, W / 2, gy + mw + 112, W - 120);
        gy += mw + 150;
      });
      // Congratulations line under the medals.
      ctx.fillStyle = '#fff'; ctx.font = '800 50px system-ui, sans-serif';
      ctx.fillText(t('¡Felicidades por haber completado tu entrenamiento!'), W / 2, 1580, W - 100);
      // Calories, time and exercises — centered row at the bottom.
      const keys = (['kcal', 'minutes', 'exercises'] as Key[]).filter(k => show[k]);
      const cw = 240, totalW = cw * keys.length, startX = (W - totalW) / 2, top = 1650;
      keys.forEach((k, i) => {
        const x = startX + i * cw + cw / 2;
        ctx.fillStyle = '#fff'; ctx.font = '800 68px system-ui, sans-serif'; ctx.fillText(labels[k][0], x, top + 84, cw - 20);
        ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = '600 31px system-ui, sans-serif'; ctx.fillText(labels[k][1], x, top + 132, cw - 20);
      });
      c.toBlob(b => { if (alive) setBlob(b); }, 'image/png');
    })();
    return () => { alive = false; };
  }, [bg, show, stats, t]); // eslint-disable-line react-hooks/exhaustive-deps

  function pick(f?: File) { if (f) setBg(URL.createObjectURL(f)); }
  async function deliver() {
    if (!blob) return;
    const file = new File([blob], 'break-free-entrenamiento.png', { type: 'image/png' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Break Free' }); return; } catch (e) { if ((e as DOMException).name === 'AbortError') return; }
    }
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  return <div className="share-card-screen" role="dialog" aria-modal="true" aria-label={t('Compartir resultados')}>
    <button type="button" className="reading-back share-card-back" aria-label={t('Volver')} onClick={onClose}><ArrowLeft size={26} strokeWidth={2.25} /></button>
    <canvas ref={canvas} width={W} height={H} className="share-card-canvas" />
    <div className="share-card-photo">
      <label className="share-card-pick"><Camera size={16} />{t('Selfie')}<input type="file" accept="image/*" capture="user" hidden onChange={e => pick(e.target.files?.[0])} /></label>
      <label className="share-card-pick"><ImagePlus size={16} />{t('Elegir foto')}<input type="file" accept="image/*" hidden onChange={e => pick(e.target.files?.[0])} /></label>
      {bg !== defaultBg && <Button variant="ghost" size="sm" onClick={() => setBg(defaultBg)}>{t('Foto original')}</Button>}
    </div>
    <div className="share-card-toggles">{(Object.keys(show) as Key[]).map(k => <label key={k}><span>{labels[k][1]}</span><Switch checked={show[k]} onCheckedChange={v => setShow(s => ({ ...s, [k]: v }))} /></label>)}
      <button type="button" className="share-card-download" disabled={!blob} onClick={deliver}><Download size={16} />{t('Descargar')}</button></div>
  </div>;
}
