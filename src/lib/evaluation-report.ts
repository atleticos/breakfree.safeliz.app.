import { CONDITIONS, FAMILY, HABIT_GROUPS, SYMPTOMS } from './evaluation-model';
import { WELLNESS_METRICS, latest, type MetricEntry } from './wellness-model';

export type ReportSection = { title: string; rows: [string, string][] };
const EMPTY = 'Sin registrar';
const NONE = 'Ninguno marcado';

/** Groups the consultant's saved answers into report sections. Only stored answers appear: nothing is inferred. */
export function evaluationReport(data: Record<string, string>): ReportSection[] {
  const text = (label: string): [string, string] => [label, (data[label] ?? '').trim().replace('T', ' ') || EMPTY];
  const marked = (label: string, list: string[], prefix: string): [string, string] => [label, list.filter(item => data[prefix + item] === 'Sí').join(', ') || NONE];
  return [
    { title: 'Cita y contexto', rows: ['Horario', 'Lugar', 'Enfermedades destacadas', 'Notas previas'].map(text) },
    { title: 'Datos generales', rows: ['Paciente', 'Sexo', 'Fecha de nacimiento', 'Altura', 'Empresa o negocio', 'Dirección', 'Ciudad', 'Otro', 'Número de teléfono', 'Número de WhatsApp'].map(text) },
    { title: 'Prioridades', rows: ['1ª prioridad de salud / cuerpo', '2ª prioridad de salud / cuerpo'].map(text) },
    { title: 'Historial familiar y medicación', rows: [marked('Antecedentes familiares', FAMILY, 'Familiar: '), text('Detalle del historial familiar'), text('Medicaciones que toma actualmente')] },
    { title: 'Afecciones y síntomas', rows: [marked('Afecciones preexistentes', CONDITIONS, 'Afección: '), text('Detalle de afecciones / Otros'), marked('Síntomas', SYMPTOMS, 'Síntoma: '), text('Estreñimiento: días'), text('Otros síntomas')] },
    { title: 'Hábitos', rows: Object.entries(HABIT_GROUPS).map(([group, list]) => marked(group, list, group + ': ')) },
    { title: 'Materiales / Plan elegido', rows: ['Plan elegido', 'Fecha de inicio del plan', 'Fecha de entrega', 'Estado de entrega', 'Materiales / libros / recursos', 'Notas de materiales'].map(text) },
  ];
}

/** Latest recorded value of each measure, with its date. Measures never recorded are left out. */
export function measuresReport(entries: MetricEntry[]): ReportSection {
  const rows: [string, string][] = [];
  for (const def of WELLNESS_METRICS) {
    const e = latest(entries, def.id); if (!e) continue;
    rows.push([def.label, `${e.value}${e.value2 !== null ? '/' + e.value2 : ''} ${def.unit} (${e.measured_on})`]);
  }
  return { title: 'Composición y progreso (último registro)', rows };
}
