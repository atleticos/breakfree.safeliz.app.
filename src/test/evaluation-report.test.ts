import { describe, expect, it } from 'vitest';
import { evaluationReport, measuresReport } from '@/lib/evaluation-report';
import { consentPdf, evaluationReportPdf } from '@/lib/evaluation-pdf';

const consent = { signer_name: 'Lucía Garí', identity_number: 'X1234567', consultant_name: 'Ana Pérez', consultant_phone: '+34 600 000 000', document_text: 'Autorizo el tratamiento de mis datos.\nSegunda línea — con ñ y 😀.', client_signature: [[[0.1, 0.2], [0.8, 0.7]]], consultant_signature: [[[0.2, 0.2], [0.5, 0.9]]], signed_at: '2026-12-01T10:00:00Z' };
const head = (b: Blob) => new Promise<string>(done => { const r = new FileReader(); r.onload = () => done(String(r.result).slice(0, 5)); r.readAsText(b.slice(0, 5)); });

describe('evaluation report', () => {
  it('lists only the answers marked Sí and labels blanks without inventing values', () => {
    const sections = evaluationReport({ 'Familiar: Diabetes': 'Sí', 'Familiar: Cáncer': 'No', 'Hábitos: Fuma todos los días': 'Sí', Ciudad: 'Madrid' });
    const row = (title: string, label: string) => sections.find(s => s.title === title)!.rows.find(r => r[0] === label)![1];
    expect(row('Historial familiar y medicación', 'Antecedentes familiares')).toBe('Diabetes');
    expect(row('Hábitos', 'Hábitos')).toBe('Fuma todos los días');
    expect(row('Hábitos', 'Alimentación')).toBe('Ninguno marcado');
    expect(row('Datos generales', 'Ciudad')).toBe('Madrid');
    expect(row('Datos generales', 'Dirección')).toBe('Sin registrar');
  });
  it('reports the latest recorded measure and omits measures never taken', () => {
    const s = measuresReport([{ id: '1', metric: 'weight', value: 82, value2: null, measured_on: '2026-11-01' }, { id: '2', metric: 'weight', value: 80, value2: null, measured_on: '2026-12-01' }, { id: '3', metric: 'blood_pressure', value: 120, value2: 80, measured_on: '2026-12-01' }]);
    expect(s.rows).toContainEqual(['Peso', '80 kg (2026-12-01)']);
    expect(s.rows.find(r => r[1].startsWith('120/80'))).toBeTruthy();
    expect(s.rows).toHaveLength(2);
  });
  it('builds real PDF files for the consent and the report, even with unsupported characters', async () => {
    expect(await head(await consentPdf(consent))).toBe('%PDF-');
    const report = await evaluationReportPdf({ name: 'Lucía Garí', createdAt: '2026-12-01T09:00:00Z', status: 'completed', sections: evaluationReport({ 'Notas previas': 'x'.repeat(900) + ' 😀' }), consent });
    expect(await head(report)).toBe('%PDF-'); expect(report.size).toBeGreaterThan(2000);
    expect(await head(await evaluationReportPdf({ name: 'Sin firma', createdAt: '2026-12-01T09:00:00Z', status: 'draft', sections: [], consent: null }))).toBe('%PDF-');
  });
});
