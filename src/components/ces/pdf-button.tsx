import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { deliverFile } from '@/lib/file-delivery';
import { loadPdfLib } from '@/lib/evaluation-pdf';

/** Builds a PDF on tap and hands it to the device. The PDF library is warmed on mount so the tap stays a user gesture. */
export function PdfButton({ label, filename, build, variant = 'outline' }: { label: string; filename: string; build: () => Promise<Blob>; variant?: 'outline' | 'default' }) {
  const [state, setState] = useState<'idle' | 'busy' | 'error'>('idle');
  useEffect(() => { void loadPdfLib().catch(() => undefined); }, []);
  async function run() {
    setState('busy');
    try { await deliverFile(await build(), filename); setState('idle'); }
    catch { setState('error'); }
  }
  return <span className="pdf-button"><Button type="button" variant={variant} disabled={state === 'busy'} onClick={() => void run()}><Download size={16} aria-hidden="true" />{state === 'busy' ? 'Preparando PDF…' : label}</Button>{state === 'error' && <small role="alert">No se pudo crear el PDF. Inténtalo de nuevo.</small>}</span>;
}
