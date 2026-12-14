import { useEffect, useRef, useState } from 'react';
import { useAccountSettings } from './account-settings';

/** Renders every page of a PDF to canvases so magazines read on any phone, online or from a saved copy. */
export function PdfReader({ source }: { source: Blob | string }) {
  const { t } = useAccountSettings();
  const host = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  useEffect(() => {
    let cancelled = false; const el = host.current; if (!el) return;
    el.replaceChildren(); setState('loading');
    (async () => {
      try {
        const pdfjs = await import('pdfjs-dist');
        const worker = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
        pdfjs.GlobalWorkerOptions.workerSrc = worker;
        const data = typeof source === 'string' ? { url: source } : { data: new Uint8Array(await source.arrayBuffer()) };
        const doc = await pdfjs.getDocument(data).promise;
        const width = Math.min(el.clientWidth || 360, 900);
        for (let n = 1; n <= doc.numPages && !cancelled; n++) {
          const page = await doc.getPage(n);
          const base = page.getViewport({ scale: 1 });
          const ratio = window.devicePixelRatio || 1;
          const viewport = page.getViewport({ scale: (width / base.width) * ratio });
          const canvas = document.createElement('canvas');
          canvas.width = viewport.width; canvas.height = viewport.height;
          canvas.style.width = '100%'; canvas.setAttribute('aria-label', `${t('Página')} ${n}`);
          el.appendChild(canvas);
          await page.render({ canvas, viewport }).promise;
          if (n === 1 && !cancelled) setState('ready');
        }
      } catch { if (!cancelled) setState('error'); }
    })();
    return () => { cancelled = true; };
  }, [source, t]);
  return <div className="pdf-reader">
    {state === 'loading' && <p className="coach-muted">{t('Cargando revista…')}</p>}
    {state === 'error' && <p className="coach-muted">{t('No se pudo abrir la revista. Comprueba tu conexión o guárdala para leer sin conexión.')}</p>}
    <div ref={host} className="pdf-pages" />
  </div>;
}
