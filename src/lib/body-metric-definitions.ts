export type Def = { id: string; label: string; unit: string; dual?: boolean; step?: number };
export const DEFAULT_METRICS: Def[] = [
 { id: 'bmr', label: 'Índice metabólico basal', unit: 'kcal', step: 1 },
 { id: 'weight', label: 'Peso', unit: 'kg' },
 { id: 'body_fat', label: 'Grasa corporal', unit: '%' },
 { id: 'visceral_fat', label: 'Grasa visceral', unit: 'nivel', step: 1 },
 { id: 'muscle_mass', label: 'Masa muscular', unit: 'kg' },
 { id: 'waist', label: 'Circunferencia abdominal', unit: 'cm' },
 { id: 'blood_pressure', label: 'Presión arterial', unit: 'mmHg', dual: true, step: 1 },
 { id: 'heart_rate', label: 'Ritmo cardíaco', unit: 'lpm', step: 1 },
 { id: 'bmi', label: 'Índice de masa corporal', unit: 'kg/m²' },
 { id: 'metabolic_age', label: 'Edad metabólica', unit: 'años', step: 1 },
];
export const EXTRA_METRICS: Def[] = [
 { id: 'body_water', label: 'Agua corporal', unit: '%' }, { id: 'bone_mass', label: 'Masa ósea', unit: 'kg' },
 { id: 'protein', label: 'Proteína', unit: '%' }, { id: 'lean_mass', label: 'Masa magra', unit: 'kg' },
 { id: 'fat_mass', label: 'Masa grasa', unit: 'kg' }, { id: 'skeletal_muscle', label: 'Músculo esquelético', unit: '%' },
 { id: 'subcutaneous_fat', label: 'Grasa subcutánea', unit: '%' }, { id: 'height', label: 'Altura', unit: 'cm', step: 1 },
 { id: 'waist_hip', label: 'Relación cintura-cadera', unit: '', step: 0.01 }, { id: 'neck', label: 'Circunferencia de cuello', unit: 'cm' },
 { id: 'chest', label: 'Circunferencia de pecho', unit: 'cm' }, { id: 'waist_navel', label: 'Cintura (ombligo)', unit: 'cm' },
 { id: 'hip', label: 'Circunferencia de cadera', unit: 'cm' }, { id: 'arm_left', label: 'Brazo izquierdo', unit: 'cm' },
 { id: 'arm_right', label: 'Brazo derecho', unit: 'cm' }, { id: 'forearm', label: 'Antebrazo', unit: 'cm' },
 { id: 'thigh_left', label: 'Muslo izquierdo', unit: 'cm' }, { id: 'thigh_right', label: 'Muslo derecho', unit: 'cm' },
 { id: 'calf', label: 'Pantorrilla', unit: 'cm' }, { id: 'glucose', label: 'Glucosa en sangre', unit: 'mg/dL', step: 1 },
 { id: 'cholesterol', label: 'Colesterol', unit: 'mg/dL', step: 1 }, { id: 'vo2max', label: 'VO2 máx', unit: 'ml/kg/min' },
 { id: 'oxygen', label: 'Saturación de oxígeno', unit: '%', step: 1 }, { id: 'sleep_hours', label: 'Horas de sueño', unit: 'h' },
 { id: 'steps', label: 'Pasos diarios', unit: 'pasos', step: 1 },
];
