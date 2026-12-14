import type { PDFFont, PDFPage } from 'pdf-lib';
import type { Signature } from './evaluation-model';
import type { ReportSection } from './evaluation-report';

export type ConsentDoc = { signer_name: string; identity_number: string; consultant_name?: string | null; consultant_phone?: string | null; document_text: string; client_signature: unknown; consultant_signature?: unknown; signed_at: string };
export type ReportDoc = { name: string; createdAt: string; status: string; sections: ReportSection[]; consent: ConsentDoc | null };

const W = 595, H = 842, M = 48;
export const loadPdfLib = () => import('pdf-lib');
const when = (iso: string) => new Date(iso).toLocaleString('es', { dateStyle: 'long', timeStyle: 'short' });

async function writer(title: string, subtitle: string) {
  const { PDFDocument, StandardFonts, rgb } = await loadPdfLib();
  const doc = await PDFDocument.create(); doc.setTitle(title);
  const regular = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const known = new Set(regular.getCharacterSet());
  const safe = (s: string) => [...s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\t/g, ' ')].map(c => known.has(c.codePointAt(0)!) ? c : '?').join('');
  const ink = rgb(.1, .14, .2), muted = rgb(.4, .45, .52), brand = rgb(.12, .42, .86), line = rgb(.85, .88, .92);
  let page: PDFPage = doc.addPage([W, H]); let y = H - M;
  const fresh = () => { page = doc.addPage([W, H]); y = H - M; };
  const need = (h: number) => { if (y - h < M) fresh(); };
  const wrap = (text: string, font: PDFFont, size: number, width: number) => {
    const out: string[] = [];
    for (const para of safe(text).split(/\r?\n/)) {
      let cur = '';
      for (const word of para.split(' ')) {
        let w = word;
        while (font.widthOfTextAtSize(w, size) > width) { let n = w.length; while (n > 1 && font.widthOfTextAtSize(w.slice(0, n), size) > width) n--; if (cur) { out.push(cur); cur = ''; } out.push(w.slice(0, n)); w = w.slice(n); }
        const next = cur ? cur + ' ' + w : w;
        if (font.widthOfTextAtSize(next, size) > width) { out.push(cur); cur = w; } else cur = next;
      }
      out.push(cur);
    }
    return out;
  };
  const text = (s: string, o: { font?: PDFFont; size?: number; color?: typeof ink; x?: number; width?: number; gap?: number } = {}) => {
    const font = o.font ?? regular, size = o.size ?? 10, x = o.x ?? M, lh = size * 1.4;
    for (const l of wrap(s, font, size, o.width ?? W - M - x)) { need(lh); y -= lh; page.drawText(l, { x, y, size, font, color: o.color ?? ink }); }
    y -= o.gap ?? 4;
  };
  // Header band
  page.drawRectangle({ x: 0, y: H - 92, width: W, height: 92, color: brand });
  page.drawText('BREAK FREE', { x: M, y: H - 38, size: 11, font: bold, color: rgb(1, 1, 1) });
  page.drawText(safe(title), { x: M, y: H - 62, size: 18, font: bold, color: rgb(1, 1, 1) });
  page.drawText(safe(subtitle), { x: M, y: H - 80, size: 10, font: regular, color: rgb(1, 1, 1) });
  y = H - 108;
  return {
    heading(s: string) { need(44); y -= 12; text(s, { font: bold, size: 13, color: brand, gap: 2 }); page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 1, color: line }); y -= 6; },
    paragraph(s: string) { text(s, { size: 9.5, gap: 6 }); },
    row(label: string, value: string) { need(30); text(label, { font: bold, size: 8.5, color: muted, gap: 0 }); text(value, { size: 10.5, gap: 6 }); },
    signature(label: string, value: unknown) {
      const bw = 240, bh = 80; need(bh + 30); text(label, { font: bold, size: 9, color: muted, gap: 2 });
      const top = y; page.drawRectangle({ x: M, y: top - bh, width: bw, height: bh, borderColor: line, borderWidth: 1 });
      for (const stroke of (Array.isArray(value) ? value : []) as Signature) for (let i = 1; i < stroke.length; i++) {
        const a = stroke[i - 1]!, b = stroke[i]!;
        page.drawLine({ start: { x: M + (a[0] ?? 0) * bw, y: top - (a[1] ?? 0) * bh }, end: { x: M + (b[0] ?? 0) * bw, y: top - (b[1] ?? 0) * bh }, thickness: 1.2, color: ink });
      }
      y = top - bh - 12;
    },
    async blob() {
      const pages = doc.getPages();
      pages.forEach((p, i) => p.drawText(safe(`Documento confidencial · Página ${i + 1} de ${pages.length}`), { x: M, y: 24, size: 8, font: regular, color: muted }));
      const bytes = await doc.save(); return new Blob([bytes.slice().buffer], { type: 'application/pdf' });
    },
  };
}
type Writer = Awaited<ReturnType<typeof writer>>;
function consentBlock(w: Writer, c: ConsentDoc) {
  w.row('Nombre y apellidos del cliente', c.signer_name); w.row('DNI / NIE / Pasaporte', c.identity_number); w.row('Fecha de la firma', when(c.signed_at));
  w.paragraph(c.document_text);
  w.signature('Firma del cliente', c.client_signature);
  if (!c.consultant_name) { w.row('Consultor/a', 'Firmado por el cliente desde su perfil, sin consultor presente'); return; }
  w.row('Consultor/a', `${c.consultant_name} · ${c.consultant_phone ?? ''}`);
  w.signature('Firma del consultor', c.consultant_signature);
}
/** The signed authorization exactly as stored: text snapshot, names, date and both signatures. */
export async function consentPdf(c: ConsentDoc) {
  const w = await writer('Consentimiento firmado', `${c.signer_name} · ${when(c.signed_at)}`);
  w.heading('Autorización'); consentBlock(w, c); return w.blob();
}
/** Evaluation report for the consultant: stored answers, latest measures and the signed consent. */
export async function evaluationReportPdf(r: ReportDoc) {
  const w = await writer('Informe de evaluación de estilo de vida', `${r.name} · Evaluación del ${when(r.createdAt)} · ${r.status === 'completed' ? 'Completada' : 'En curso'}`);
  for (const s of r.sections) { if (!s.rows.length) continue; w.heading(s.title); for (const [label, value] of s.rows) w.row(label, value); }
  w.heading('Consentimiento y firma');
  if (r.consent) consentBlock(w, r.consent); else w.paragraph('Esta evaluación todavía no tiene una autorización firmada.');
  return w.blob();
}
