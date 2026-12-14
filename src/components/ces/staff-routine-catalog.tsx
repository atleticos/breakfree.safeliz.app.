import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { useAccountSettings } from './account-settings';
import { useCES } from './provider';
import { allProgramPlansOptions, type WorkoutPlan } from './plans-data';
import { planSessionExercises } from './workout-plan-days';
import { estimatedWorkoutMinutes } from './workout-duration';
import { levels } from './routine-library';
import { levelCoverImages } from './level-covers';
import { CoverUpload, routineCoversOptions } from './routine-covers';
import training from '@/assets/training.webp';
import { equipmentCovers, mergeEquipment, equipmentPlans, equipmentSections, trainingProgramPlans } from './training-library';

/** Read-only overview so staff see exactly the routines members can choose. */
export function StaffRoutineCatalog({ onEdit }: { onEdit: (id: string) => void }) {
  const { t } = useAccountSettings(); const { user } = useCES();
  const { data: rows = [] } = useQuery(allProgramPlansOptions(user?.id ?? null));
  const program = useMemo(() => trainingProgramPlans(rows), [rows]);
  const extras = useMemo(() => mergeEquipment(equipmentPlans(), rows), [rows]);
  const { data: covers } = useQuery(routineCoversOptions());
  const coverOf = (p: WorkoutPlan) => { const lv = levels.find(l => l.label === p.level)?.id ?? p.level; return covers?.[`plan:${p.replaces ?? p.id}`] ?? ('equipment' in p ? equipmentCovers[(p as { equipment: string }).equipment] : undefined) ?? covers?.[`level:${lv}`] ?? levelCoverImages[lv] ?? training; };
  const [tab, setTab] = useState<string>('program');
  const tabs = [{ id: 'program', label: 'Programa de 10 semanas' }, ...equipmentSections.map(s => ({ id: s.id, label: s.label }))];
  const card = (p: WorkoutPlan, day = 1) => {
    const ex = planSessionExercises(p, day);
    return <article key={`${p.id}-${day}`} className="staff-routine-card">
      <img loading="lazy" decoding="async" src={coverOf(p)} alt="" />
      <strong>{t(p.level)}</strong><span>{t(p.title)}</span>
      <small>{ex.length} {t('ejercicios')} · ≈{estimatedWorkoutMinutes(ex)} {t('min')}</small>
      {<Button size="sm" variant="outline" onClick={() => onEdit(p.id)}>{t('Editar')}</Button>}
      <CoverUpload coverKey={`plan:${p.replaces ?? p.id}`} />
    </article>;
  };
  return <section className="staff-routine-catalog">
    <h2>{t('Rutinas disponibles para clientes')}</h2>
    <div className="staff-routine-tabs" role="tablist">{tabs.map(x => <Button key={x.id} role="tab" size="sm" aria-selected={tab === x.id} variant={tab === x.id ? 'default' : 'outline'} onClick={() => setTab(x.id)}>{t(x.label)}</Button>)}</div>
    {tab === 'program' ? program.map(({ week, plans }) => <div key={week} className="staff-routine-group"><h3>{t('Semana')} {week}<span>{plans.length} {t('rutinas')}</span></h3><div className="staff-routine-grid">{plans.map(p => card(p))}</div></div>)
      : <div className="staff-routine-grid">{extras.filter(p => p.equipment === tab).map(p => card(p))}</div>}
  </section>;
}
