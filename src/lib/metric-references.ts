// Reference tables copied from the printed Break Free manual. Cell text is shown as printed;
// a value is placed in the first column whose printed range contains it, never by an invented rule.
export type Sex = 'femenino' | 'masculino';
export type RefRow = { cells: string[]; active?: boolean; hits?: number[] };
export type RefTable = { title?: string; columns: string[]; rows: RefRow[] };
export type MetricReference = { intro: string; tables: RefTable[]; status: string | null; list?: string[]; note?: string; source?: string };
export type RefContext = { sex?: Sex | undefined; age?: number | undefined; heightCm?: number | undefined };

/** True when the printed range ("66-81", "82+", "< 21.0", "> 39.0", "≤9") contains the value. */
export function inPrintedRange(text: string, value: number): boolean {
  const t = text.replace(/,/g, '.').replace(/%/g, '').trim();
  const range = /^(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)$/.exec(t);
  if (range) return value >= Number(range[1]) && value <= Number(range[2]);
  const from = /^(?:[>≥]\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*\+)$/.exec(t);
  if (from) return value >= Number(from[1] ?? from[2]);
  const below = /^<\s*(\d+(?:\.\d+)?)$/.exec(t);
  if (below) return value < Number(below[1]);
  const upTo = /^≤\s*(\d+(?:\.\d+)?)$/.exec(t);
  if (upTo) return value <= Number(upTo[1]);
  return t !== '' && Number(t) === value;
}
export function ageFromBirth(birth: string | undefined, today = new Date()): number | undefined {
  if (!birth || !/^\d{4}-\d{2}-\d{2}/.test(birth)) return undefined;
  const [y, m, d] = birth.slice(0, 10).split('-').map(Number);
  if (y === undefined || m === undefined || d === undefined) return undefined;
  const age = today.getFullYear() - y - (today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d) ? 1 : 0);
  return age >= 0 && age < 130 ? age : undefined;
}

type AgeRow = [label: string, from: number, to: number, ...cells: string[]];
const SEX_LABEL: Record<Sex, string> = { masculino: 'Hombres', femenino: 'Mujeres' };
const HEART: Record<Sex, AgeRow[]> = {
  masculino: [['18-25', 18, 25, '82+', '66-81', '62-65', '56-61'], ['26-35', 26, 35, '82+', '66-81', '62-65', '55-61'], ['36-45', 36, 45, '83+', '67-82', '63-66', '57-62'], ['46-55', 46, 55, '84+', '68-83', '64-67', '58-63'], ['56-65', 56, 65, '82+', '68-81', '62-67', '57-61'], ['65+', 66, 200, '80+', '66-79', '62-65', '56-61']],
  femenino: [['18-25', 18, 25, '85+', '71-84', '66-74', '61-65'], ['26-35', 26, 35, '83+', '70-82', '65-73', '60-64'], ['36-45', 36, 45, '85+', '71-84', '65-74', '60-64'], ['46-55', 46, 55, '84+', '71-83', '66-74', '61-65'], ['56-65', 56, 65, '84+', '70-83', '65-73', '60-64'], ['65+', 66, 200, '80+', '73-79', '65-72', '60-64']],
};
const FAT: Record<Sex, AgeRow[]> = {
  femenino: [['20-39', 20, 39, '< 21.0', '21.0 - 32.9', '33.0 - 38.9', '> 39.0'], ['40-59', 40, 59, '< 23.0', '23.0 - 33.9', '34.0 - 39.9', '> 40.0'], ['60-79', 60, 79, '< 24.0', '23.0 - 35.9', '36.0 - 41.9', '> 42.0']],
  masculino: [['20-39', 20, 39, '< 8.0', '8.0 - 19.9', '20.0 - 24.9', '> 25.0'], ['40-59', 40, 59, '< 12.0', '11.0 - 21.9', '22.0 - 27.9', '> 28.0'], ['60-79', 60, 79, '< 13.0', '13.0 - 24.9', '25.0 - 29.9', '> 30.0']],
};
const IDEAL: Record<Sex, string[][]> = {
  masculino: [['1,50', '42,8-49,5', '45,0-54,0', '47,3-58,6'], ['1,55', '45,4-52,6', '47,8-57,6', '50,2-62,5'], ['1,60', '48,1-55,8', '51,2-61,4', '53,8-66,6'], ['1,65', '50,9-59,2', '54,7-65,5', '57,6-71,0'], ['1,70', '53,8-62,8', '58,0-69,8', '61,2-75,5'], ['1,75', '56,8-66,5', '61,6-74,2', '64,9-80,2'], ['1,80', '59,8-70,5', '64,8-78,7', '68,6-85,1'], ['1,85', '63,0-74,6', '68,2-83,3', '72,5-90,3'], ['1,90', '66,3-79,0', '72,0-87,5', '76,3-95,6'], ['1,95', '69,7-83,6', '75,0-92,0', '79,4-101,0'], ['2,00', '73,2-88,3', '78,2-96,8', '82,7-106,7']],
  femenino: [['1,50', '41,3-47,6', '43,5-52,0', '45,8-56,2'], ['1,55', '43,7-50,6', '46,0-55,4', '48,4-60,2'], ['1,60', '46,2-53,8', '48,7-58,9', '51,2-64,3'], ['1,65', '48,8-57,2', '51,6-62,6', '54,1-68,6'], ['1,70', '51,5-60,8', '54,4-66,3', '57,2-73,0'], ['1,75', '54,3-64,5', '57,5-70,2', '60,3-77,6'], ['1,80', '57,2-68,3', '60,5-74,2', '63,6-82,3'], ['1,85', '60,2-72,3', '63,6-78,3', '67,0-87,1'], ['1,90', '63,3-76,4', '66,9-82,5', '70,6-92,0'], ['1,95', '66,5-80,6', '70,2-86,9', '74,3-97,2'], ['2,00', '69,8-84,9', '73,8-91,6', '78,2-102,7']],
};
const MUSCLE: Record<Sex, string[][]> = {
  femenino: [['18-39', '< 24.3', '24.3 - 30.3', '30.4 - 35.3', '> 35.4'], ['40-59', '< 24.1', '24.2 - 30.1', '30.2 - 35.1', '> 35.2'], ['60-79', '< 23.9', '24.0 - 29.9', '30.0 - 34.9', '> 35.0']],
  masculino: [['18-39', '< 33.3', '33.4 - 39.1', '39.2 - 44.0', '> 44.1'], ['40-59', '< 33.1', '33.2 - 39.1', '39.1 - 43.8', '> 43.9'], ['60-79', '< 32.9', '33.0 - 38.9', '39.0 - 43.6', '> 43.7']],
};
const WAIST: Record<Sex, [number, number]> = { masculino: [94, 103], femenino: [80, 89] };
const NIH = 'Adaptado de las directrices del NIH y la OMS sobre el IMC; Gallagher et al., American Journal of Clinical Nutrition, vol. 72, septiembre de 2000.';
const AHA = 'Asociación Americana del Corazón.';
const NEED_PROFILE = 'Añade tu sexo y tu fecha de nacimiento en «Mi perfil» para ver marcada tu categoría.';
const sexes = (sex: Sex | undefined): Sex[] => (sex ? [sex] : ['masculino', 'femenino']);

/** Sex/age grid: one table per sex, the member's age row active and the first matching column hit. */
function ageTables(data: Record<Sex, AgeRow[]>, columns: string[], value: number | undefined, ctx: RefContext) {
  let status: string | null = null;
  const tables = sexes(ctx.sex).map(sex => ({ title: SEX_LABEL[sex], columns: ['Edad', ...columns], rows: data[sex].map(([label, from, to, ...cells]): RefRow => {
    const mine = ctx.sex === sex && ctx.age !== undefined && ctx.age >= from && ctx.age <= to;
    if (!mine || value === undefined) return { cells: [label, ...cells], active: mine };
    const hit = cells.findIndex(c => inPrintedRange(c, value));
    if (hit >= 0) status = columns[hit] ?? null;
    return { cells: [label, ...cells], active: true, hits: hit >= 0 ? [hit + 1] : [] };
  }) }));
  return { tables, status: status as string | null };
}
function scale(rows: [name: string, text: string, test: (v: number) => boolean][], value: number | undefined) {
  const hit = value === undefined ? -1 : rows.findIndex(r => r[2](value));
  return { table: { columns: ['Categoría', 'Rango'], rows: rows.map(([name, text], i): RefRow => ({ cells: [name, text], active: i === hit })) }, status: hit >= 0 ? rows[hit]![0] : null };
}
export function pressureCategory(sys: number, dia: number) {
  if (sys > 180 || dia > 110) return 4; if (sys >= 160 || dia >= 100) return 3; if (sys >= 140 || dia >= 90) return 2; if (sys >= 120 || dia >= 80) return 1; return 0;
}

export function metricReference(metric: string, value: number | undefined, value2: number | null | undefined, ctx: RefContext): MetricReference {
  switch (metric) {
    case 'weight': {
      const h = ctx.heightCm ? (Math.round(ctx.heightCm / 5) * 5 / 100).toFixed(2).replace('.', ',') : null;
      return { intro: 'El peso es un indicador entre varios y se lee junto con la composición corporal. La tabla del manual orienta el peso según la altura y la complexión.', status: null,
        tables: sexes(ctx.sex).map(sex => ({ title: SEX_LABEL[sex], columns: ['Altura', 'Complexión pequeña', 'Complexión media', 'Complexión grande'], rows: IDEAL[sex].map(cells => ({ cells, active: !!ctx.sex && cells[0] === h })) })),
        note: ctx.sex && ctx.heightCm ? 'Se marca la fila más cercana a tu altura. La complexión la valora tu consultor.' : 'Añade tu sexo en «Mi perfil» y registra tu altura para ver marcada tu fila.' };
    }
    case 'bmi': {
      const s = scale([['Delgadez severa', 'Menor de 16', v => v < 16], ['Delgadez moderada', '16 – 17', v => v < 17], ['Delgadez leve', '17 – 18,5', v => v < 18.5], ['Normal', '18,5 – 25', v => v < 25], ['Sobrepeso', '25 – 30', v => v < 30], ['Obesidad clase I', '30 – 35', v => v < 35], ['Obesidad clase II', '35 – 40', v => v <= 40], ['Obesidad clase III', 'Mayor de 40', v => v > 40]], value);
      return { intro: 'Relaciona tu peso con tu altura (peso ÷ altura²). Es una referencia para adultos y no distingue la grasa del músculo.', tables: [s.table], status: s.status };
    }
    case 'body_fat': {
      const g = ageTables(FAT, ['Bajo', 'Normal', 'Alto', 'Muy alto'], value, ctx);
      return { intro: 'Indica qué parte de tu peso es grasa. El rango de referencia cambia con el sexo y la edad.', ...g, source: NIH, ...(g.status ? {} : { note: NEED_PROFILE }) };
    }
    case 'waist': {
      let status: string | null = null;
      const tables = sexes(ctx.sex).map(sex => { const [ideal, high] = WAIST[sex]; const s = scale([['Ideal', `${ideal} cm`, v => v <= ideal], ['Riesgo', `${ideal + 1} – ${high - 1} cm`, v => v < high], ['Alto riesgo', `Mayor de ${high} cm`, v => v >= high]], ctx.sex === sex ? value : undefined); if (s.status) status = s.status; return { title: SEX_LABEL[sex], ...s.table }; });
      return { intro: 'Se mide alrededor del abdomen. Refleja la grasa acumulada en la zona central del cuerpo.', tables, status, source: AHA, ...(ctx.sex ? {} : { note: 'Añade tu sexo en «Mi perfil» para ver marcada tu categoría.' }) };
    }
    case 'visceral_fat': {
      const s = scale([['Normal', '≤ 9', v => v <= 9], ['Alta', '10 – 15', v => v <= 15], ['Muy alta', '≥ 15', v => v > 15]], value);
      return { intro: 'Es la grasa acumulada entre los órganos. El nivel lo da la báscula de composición corporal.', tables: [s.table], status: s.status, source: 'Omron Healthcare.' };
    }
    case 'blood_pressure': {
      const cat = value !== undefined && value2 != null ? pressureCategory(value, value2) : -1;
      const rows: [string, string, string][] = [['Normal', 'Menos de 120', 'Menos de 80'], ['Prehipertensión', '120 a 139', '80 a 89'], ['Hipertensión grado 1', '140 a 159', '90 a 99'], ['Hipertensión grado 2', '160 o más', '100 o más'], ['Crisis hipertensiva', 'Más de 180', 'Más de 110']];
      return { intro: 'Es la fuerza de la sangre sobre las arterias: la sistólica al latir el corazón y la diastólica entre latidos. Cuenta la categoría más alta de las dos cifras.', tables: [{ columns: ['Categoría', 'Sistólica (mmHg)', 'Diastólica (mmHg)'], rows: rows.map((cells, i) => ({ cells, active: i === cat })) }], status: cat >= 0 ? rows[cat]![0] : null, source: AHA };
    }
    case 'heart_rate': {
      const g = ageTables(HEART, ['Baja', 'Media', 'Buena', 'Excelente'], value, ctx);
      return { intro: 'Son los latidos por minuto en reposo. Mídelo sentado y tranquilo, mejor al despertar.', ...g, source: NIH, ...(g.status ? {} : { note: ctx.sex && ctx.age !== undefined ? 'Tu valor queda fuera de los rangos impresos en la tabla.' : NEED_PROFILE }) };
    }
    case 'glucose':
      return { intro: 'Es el azúcar en sangre. La lectura depende de si estás en ayunas o de cuánto hace que has comido.', status: null,
        tables: [{ columns: ['mg/dL', 'Normal', 'Glucosa alterada', 'Diabético'], rows: [{ cells: ['Glucosa en ayunas', '80 - 100', '101 - 125', '126 +'] }, { cells: ['Después de comer', '170 - 200', '192 - 230', '220 - 300'] }, { cells: ['2 o 3 horas después de comer', '120 - 140', '140 - 160', '200 +'] }] }],
        list: ['Micción frecuente', 'Mucha hambre y sed', 'Fatiga extrema', 'Visión borrosa', 'Golpes o heridas que tardan en sanar', 'Hormigueo, dolor o adormecimiento en pies o manos', 'Piel seca y picor'],
        note: 'No se marca una categoría porque el registro no guarda en qué momento se tomó la medida.', source: AHA };
    case 'oxygen': {
      const s = scale([['Normal', '96 % o más', v => v >= 96], ['Aceptable', '95 %', v => v >= 95], ['Busca asesoramiento', '93 % – 94 %', v => v >= 93], ['Consulta médica urgente', '92 % o menos', () => true]], value);
      return { intro: 'Es el porcentaje de oxígeno que transporta tu sangre, medido con un pulsioxímetro en el dedo.', tables: [s.table], status: s.status };
    }
    case 'muscle_mass':
      return { intro: 'Es el músculo que estima la báscula de composición corporal.', status: null, source: NIH,
        tables: sexes(ctx.sex).map(sex => ({ title: SEX_LABEL[sex], columns: ['Edad', 'Baja', 'Normal', 'Alta', 'Muy alta'], rows: MUSCLE[sex].map(cells => ({ cells })) })),
        note: 'La tabla del manual está en porcentaje y tu registro en kilos, por eso no se marca una categoría. Tu consultor puede leer el porcentaje en la báscula.' };
    case 'bmr':
      return { intro: 'Son las calorías que tu cuerpo gasta en reposo durante un día.', tables: [], status: null, note: 'El manual no incluye una tabla de referencia para esta medida.' };
    default:
      return { intro: '', tables: [], status: null };
  }
}
