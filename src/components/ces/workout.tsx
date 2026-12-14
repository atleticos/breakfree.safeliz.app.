import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Search, SlidersHorizontal } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import training from '@/assets/training.webp';
import { useAccountSettings } from './account-settings';
import { DailyProgressProvider, useCES } from './provider';
import { SectionHeading } from './shell';
import { WeekAccessProvider, useWeekAccess } from './week-access';
import { programPosition } from './program-motivation';
import { dayKey } from './daily-model';
import { allProgramPlansOptions, myPlansOptions, type WorkoutPlan } from './plans-data';
import { planSessionExercises } from './workout-plan-days';
import { levels, materials } from './routine-library';
import { WorkoutLauncher } from './workout-launcher';
import { estimatedWorkoutMinutes } from './workout-duration';
import { CardioTracker } from './cardio-tracker';
import { exerciseImage } from './exercise-catalog';
import { equipmentCovers, mergeEquipment, equipmentPlans, equipmentSections, trainingProgramPlans, trainingSessionId } from './training-library';
import { levelCoverImages } from './level-covers';
import { programCover } from './program-covers';
import { routineCoversOptions } from './routine-covers';

type Choice = { plan: WorkoutPlan; day: number; recordDay: string; material: string };
export function Workout() { const { activeDay } = useCES(); return activeDay ? <WorkoutLibrary /> : <WeekAccessProvider><CurrentDayWorkout /></WeekAccessProvider>; }
function CurrentDayWorkout() {
  const { access } = useWeekAccess(); const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(new Date()), []);
  const { week, day } = programPosition(access, today);
  return <DailyProgressProvider day={dayKey(week, day)}><WorkoutLibrary /></DailyProgressProvider>;
}
function WorkoutLibrary() {
  const { t } = useAccountSettings(); const { user, activeDay } = useCES();
  const { data: assigned = [], error: assignedError } = useQuery(myPlansOptions(user?.id ?? null));
  const { data: rows = [], error: programError, refetch } = useQuery(allProgramPlansOptions(user?.id ?? null));
  const { data: covers } = useQuery(routineCoversOptions());
  const [query, setQuery] = useState(''); const [level, setLevel] = useState('all');
  const [material, setMaterial] = useState('all'); const [filtersOpen, setFiltersOpen] = useState(false);
  const [selected, setSelected] = useState<Choice | null>(null);
  const match = activeDay?.match(/^w(\d+)-d(\d+)$/); const week = Number(match?.[1] ?? 1), day = Number(match?.[2] ?? 1);
  const [weekDays, setWeekDays] = useState<Record<number, number>>({});
  const program = useMemo(() => trainingProgramPlans(rows), [rows]);
  const extras = useMemo(() => mergeEquipment(equipmentPlans(), rows), [rows]);
  const levelId = (p: WorkoutPlan) => levels.find(l => l.label === p.level)?.id ?? p.level;
  const coverOf = (p: WorkoutPlan, equipment: string, d = 1) => covers?.[`plan:${p.replaces ?? p.id}`] ?? (equipment === 'none' ? (p.id.startsWith('bf-') ? programCover('none', d, Math.max(0, levels.findIndex(l => l.label === p.level))) : covers?.[`level:${levelId(p)}`] ?? levelCoverImages[levelId(p)]) : equipmentCovers[equipment] ?? exerciseImage(p.exercises[0]?.name ?? '', p.exercises[0]?.videoUrl)) ?? training;
  function visible(p: WorkoutPlan, equipment: string) {
    return (level === 'all' || levelId(p) === level) && (material === 'all' || material === equipment)
      && `${t(p.title)} ${t(p.level)} ${t(p.description)}`.toLocaleLowerCase().includes(query.toLocaleLowerCase());
  }
  function banner(p: WorkoutPlan, d: number, equipment: string, recordDay = activeDay ?? dayKey(week, day)) {
    const exercises = planSessionExercises(p, d); if (!exercises.length) return null;
    return <Button key={`${p.id}-${d}`} variant="ghost" className="workout-library-card" onClick={() => setSelected({ plan: p, day: d, recordDay, material: equipment })} aria-label={`${t('Abrir rutina')} ${t(p.level)} · ${t(p.title)} · ${t('Día')} ${d}`}>
      <img loading="eager" decoding="async" src={coverOf(p, equipment, d)} alt="" width={800} height={500} /><span className="workout-library-shade" />
      <span className="workout-library-copy"><span className="workout-library-title"><strong>{equipment === 'none' && (p.id.startsWith('bf-') || p.replaces) ? t('Rutina Break Free') : t(p.title)}</strong><small>150 XP</small></span>
        <span className="workout-library-meta">{t(p.level)} · {t('Día')} {d} · ≈{estimatedWorkoutMinutes(exercises)} {t('min')}</span></span>
    </Button>;
  }
  if (selected) return <><button type="button" className="workout-library-back" aria-label={t('Volver')} onClick={() => setSelected(null)}><ArrowLeft size={24} strokeWidth={2.25} /></button>
    <DailyProgressProvider day={selected.recordDay}><WorkoutLauncher key={`${selected.plan.id}-${selected.day}`} title={selected.plan.title} logId={trainingSessionId(selected.plan, selected.day)} exercises={planSessionExercises(selected.plan, selected.day)} level={selected.plan.level} cover={coverOf(selected.plan, selected.material, selected.day)} coverKey={`plan:${selected.plan.id}`} /></DailyProgressProvider></>;
  return <><SectionHeading title={t('Entrenamiento')} />
    <div className="workout-library-search"><Search /><input aria-label={t('Buscar rutinas')} placeholder={t('Buscar rutinas')} value={query} onChange={e => setQuery(e.target.value)} /><Button variant="ghost" size="icon" className="workout-filter-trigger" aria-label={t('Filtros de entrenamiento')} onClick={() => setFiltersOpen(true)}><SlidersHorizontal /></Button></div>
    <Dialog open={filtersOpen} onOpenChange={setFiltersOpen}><DialogContent className="workout-filter-dialog" aria-describedby={undefined}><DialogTitle>{t('Filtros de entrenamiento')}</DialogTitle>
      <div className="workout-library-filters"><label>{t('Nivel')}<select value={level} onChange={e => setLevel(e.target.value)}><option value="all">{t('Todos los niveles')}</option>{levels.map(l => <option key={l.id} value={l.id}>{t(l.label)}</option>)}</select></label>
        <label>{t('Material disponible')}<select value={material} onChange={e => setMaterial(e.target.value)}><option value="all">{t('Todos los materiales')}</option>{materials.map(m => <option key={m.id} value={m.id}>{t(m.label)}</option>)}</select></label></div><Button onClick={() => setFiltersOpen(false)}>{t('Ver resultados')}</Button></DialogContent></Dialog>
    {(assignedError || programError) && <p role="alert">{t('No se pudieron cargar los planes.')}<Button variant="ghost" onClick={() => void refetch()}>{t('Reintentar')}</Button></p>}
    <section className="workout-library-section"><CardioTracker /></section>
    {(material === 'all' || material === 'none') && <section className="workout-library-section"><h2>{t('Programa de 10 semanas')}</h2>
      {program.map(({ week: w, plans }) => {
        const list = plans.filter(p => visible(p, 'none')); const d = weekDays[w] ?? (w === week ? day : 1);
        if (!list.length) return null;
        return <details key={w} className="training-week" open={query ? true : undefined}>
          <summary>{t('Semana')} {w}<span>{list.length} {t('rutinas')}</span></summary>
          <div className="training-day-picker" role="group" aria-label={`${t('Semana')} ${w} · ${t('Días de la semana')}`}>
            {Array.from({ length: 7 }, (_, i) => <Button key={i} size="sm" variant={d === i + 1 ? 'default' : 'outline'} aria-pressed={d === i + 1} onClick={() => setWeekDays(prev => ({ ...prev, [w]: i + 1 }))}>{t('Día')} {i + 1}</Button>)}
          </div><div className="workout-library-track">{list.map(p => banner(p, d, 'none', dayKey(w, d)))}</div>
        </details>;
      })}</section>}
    {equipmentSections.map(section => {
      const list = extras.filter(p => p.equipment === section.id && visible(p, section.id));
      return list.length ? <section key={section.id} className="workout-library-section"><h2>{t(section.label)}</h2><div className="workout-library-track">{list.map(p => banner(p, 1, section.id))}</div></section> : null;
    })}
    {!!assigned.length && <section className="workout-library-section"><h2>{t('Planes de tu coach')}</h2><div className="workout-library-track">{assigned.filter(p => visible(p, 'gym')).flatMap(p => Array.from({ length: p.days }, (_, i) => banner(p, i + 1, 'gym')))}</div></section>}
    {material !== 'all' && <Button variant="ghost" onClick={() => { setQuery(''); setLevel('all'); setMaterial('all'); }}>{t('Limpiar filtros')}</Button>}
  </>;
}
