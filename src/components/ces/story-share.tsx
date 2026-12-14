import { useEffect, useState } from 'react';
import { Camera, Download, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import logo from '@/assets/break-free-logo.png.asset.json';
import w1 from '@/assets/week-reader-wide-1.jpg';
import w2 from '@/assets/week-reader-wide-2.jpg';
import w3 from '@/assets/week-reader-wide-3.jpg';
import w4 from '@/assets/week-reader-wide-4.jpg';
import w5 from '@/assets/week-reader-wide-5.jpg';
import w6 from '@/assets/week-reader-wide-6.jpg';
import w7 from '@/assets/week-reader-wide-7.jpg';
import w8 from '@/assets/week-reader-wide-8.jpg';
import w9 from '@/assets/week-reader-final-9.jpg';
import w10 from '@/assets/week-reader-wide-10.jpg';
import { useAccountSettings } from './account-settings';

export const stockPhotos = [w1, w2, w3, w4, w5, w6, w7, w8, w9, w10];
export type StoryStat = { label: string; value: string };
type Bg = { kind: 'stock'; src: string } | { kind: 'selfie'; src: string } | { kind: 'map' };

function load(src: string) { return new Promise<HTMLImageElement>((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = src; }); }
function cover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number) { const r = Math.max(w / img.width, h / img.height); ctx.drawImage(img, (w - img.width * r) / 2, (h - img.height * r) / 2, img.width * r, img.height * r); }
function token(name: string) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }

function drawRoute(ctx: CanvasRenderingContext2D, route: [number, number][], W: number, H: number) {
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, token('--primary') || 'navy'); g.addColorStop(1, token('--accent') || 'teal');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = .12; ctx.strokeStyle = token('--hero-text') || 'white'; ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 90) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += 90) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.globalAlpha = 1;
  if (route.length < 2) return;
  const lats = route.map(p => p[0]), lngs = route.map(p => p[1]);
  const [a, b, c, d] = [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)];
  const box = { x: 120, y: 420, w: W - 240, h: 820 }; const s = Math.min(box.w / Math.max(d - c, 1e-6), box.h / Math.max(b - a, 1e-6));
  const pt = (p: [number, number]) => [box.x + box.w / 2 + (p[1] - (c + d) / 2) * s, box.y + box.h / 2 - (p[0] - (a + b) / 2) * s] as const;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = token('--hero-text') || 'white'; ctx.lineWidth = 14;
  ctx.beginPath(); route.forEach((p, i) => { const [x, y] = pt(p); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke();
  const [sx, sy] = pt(route[0]!), [ex, ey] = pt(route[route.length - 1]!);
  ctx.fillStyle = token('--success') || 'green'; ctx.beginPath(); ctx.arc(sx, sy, 20, 0, 7); ctx.fill();
  ctx.fillStyle = token('--destructive') || 'red'; ctx.beginPath(); ctx.arc(ex, ey, 20, 0, 7); ctx.fill();
}

export function StoryShare({ title, stats, route }: { title: string; stats: StoryStat[]; route?: [number, number][] }) {
  const { t } = useAccountSettings();
  const [bg, setBg] = useState<Bg>(route && route.length > 1 ? { kind: 'map' } : { kind: 'stock', src: stockPhotos[0]! });
  const [url, setUrl] = useState(''); const [msg, setMsg] = useState('');
  const key = JSON.stringify(stats) + title;
  useEffect(() => {
    let live = true;
    (async () => {
      const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d'); if (!ctx) return;
      if (bg.kind === 'map') drawRoute(ctx, route ?? [], W, H); else cover(ctx, await load(bg.src), W, H);
      const shade = token('--banner-shade-dark') || 'black', ink = token('--hero-text') || 'white';
      let gr = ctx.createLinearGradient(0, 0, 0, 380); gr.addColorStop(0, shade); gr.addColorStop(1, 'transparent'); ctx.globalAlpha = .75; ctx.fillStyle = gr; ctx.fillRect(0, 0, W, 380);
      gr = ctx.createLinearGradient(0, H - 900, 0, H); gr.addColorStop(0, 'transparent'); gr.addColorStop(.45, shade); gr.addColorStop(1, shade); ctx.globalAlpha = .88; ctx.fillStyle = gr; ctx.fillRect(0, H - 900, W, 900); ctx.globalAlpha = 1;
      try { const l = await load(logo.url); const lw = 520, lh = lw * l.height / l.width; ctx.drawImage(l, (W - lw) / 2, 110, lw, lh); } catch { ctx.fillStyle = ink; ctx.font = '800 60px Manrope, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('BREAK FREE', W / 2, 180); }
      ctx.textAlign = 'left'; ctx.fillStyle = ink;
      ctx.font = '700 36px Manrope, sans-serif'; ctx.fillText(t('Entrenamiento completado').toUpperCase(), 80, H - 640, W - 160);
      ctx.font = '800 76px Manrope, sans-serif'; ctx.fillText(t(title), 80, H - 550, W - 160);
      stats.slice(0, 6).forEach((s, i) => { const x = 80 + (i % 2) * 470, y = H - 420 + Math.floor(i / 2) * 140; ctx.font = '800 58px Manrope, sans-serif'; ctx.fillText(s.value, x, y, 440); ctx.font = '600 30px Manrope, sans-serif'; ctx.globalAlpha = .8; ctx.fillText(t(s.label), x, y + 44, 440); ctx.globalAlpha = 1; });
      if (live) setUrl(cv.toDataURL('image/png'));
    })().catch(() => live && setMsg(t('No se pudo generar la imagen.')));
    return () => { live = false; };
  }, [bg, key, route, t, title]);

  async function share() {
    setMsg('');
    const blob = await (await fetch(url)).blob(); const file = new File([blob], 'breakfree-story.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Break Free' }); } catch { /* cancelado */ } return; }
    download(); setMsg(t('Tu dispositivo no permite compartir directo: descargamos la imagen para que la subas a tu historia.'));
  }
  function download() { const a = document.createElement('a'); a.href = url; a.download = 'breakfree-story.png'; a.click(); }

  return <div className="story-share">
    <div className="story-preview">{url ? <img loading="lazy" decoding="async" src={url} alt={t('Vista previa de la historia')} /> : <div role="status">{t('Cargando…')}</div>}</div>
    <p className="eyebrow">{t('Fondo')}</p>
    <div className="story-bg-track">
      {route && route.length > 1 && <button type="button" className={`story-bg story-bg-map ${bg.kind === 'map' ? 'active' : ''}`} onClick={() => setBg({ kind: 'map' })}>{t('Mapa')}</button>}
      <label className={`story-bg story-bg-selfie ${bg.kind === 'selfie' ? 'active' : ''}`}><Camera /><span>{t('Selfie')}</span><input type="file" accept="image/*" capture="user" hidden onChange={e => { const f = e.target.files?.[0]; if (f) setBg({ kind: 'selfie', src: URL.createObjectURL(f) }); }} /></label>
      {stockPhotos.map((p, i) => <button type="button" key={p} aria-label={`${t('Foto')} ${i + 1}`} className={`story-bg ${bg.kind === 'stock' && bg.src === p ? 'active' : ''}`} onClick={() => setBg({ kind: 'stock', src: p })}><img loading="lazy" decoding="async" src={p} alt="" /></button>)}
    </div>
    {msg && <p role="status">{msg}</p>}
    <div className="workout-finish-actions"><Button variant="outline" disabled={!url} onClick={download}><Download />{t('Descargar imagen')}</Button><Button disabled={!url} onClick={() => void share()}><Share2 />{t('Compartir en Instagram Stories')}</Button></div>
  </div>;
}
