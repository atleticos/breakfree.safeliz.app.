import { useAccountSettings } from './account-settings';
import { useRef } from 'react';
import { ArrowLeft, ArrowRight, Check, Dumbbell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import training from '@/assets/training.webp';

export const routineTypes = [
  { id: 'full', title: 'Full body', detail: '3 ejercicios · Mancuernas', tag: 'FUERZA', indexes: [0, 1, 2] },
  { id: 'upper', title: 'Tren superior', detail: 'Remo · Mancuerna y banco', tag: 'ENFOQUE', indexes: [1] },
  { id: 'lower', title: 'Tren inferior', detail: 'Sentadilla y peso muerto', tag: 'ENFOQUE', indexes: [0, 2] },
] as const;

export function RoutinePicker({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {const {t}=useAccountSettings();
  const track = useRef<HTMLDivElement>(null);
  function slide(direction: number) {
    const element = track.current;
    if (!element) return;
    element.scrollBy({ left: direction * (element.firstElementChild?.clientWidth ?? 300), behavior: 'smooth' });
  }
  return <section className="routine-picker" aria-label={t("Tipos de rutina")}>
    <div className="panel-title"><h2><Dumbbell size={19} />  {t("Tu entrenamiento, a tu ritmo")}</h2><div className="routine-arrows">
      <Button variant="outline" size="icon" aria-label={t("Rutina anterior")} onClick={() => slide(-1)}><ArrowLeft size={17} /></Button>
      <Button variant="outline" size="icon" aria-label={t("Siguiente rutina")} onClick={() => slide(1)}><ArrowRight size={17} /></Button>
    </div></div>
    <div className="routine-track" ref={track}>
      {routineTypes.map((routine) => <Button key={routine.id} variant="ghost" className={`routine-card ${selected === routine.id ? 'selected' : ''}`} aria-pressed={selected === routine.id} onClick={() => onSelect(routine.id)}>
        <img loading="lazy" decoding="async" src={training} alt={t("Entrenamiento de fuerza con mancuerna")} />
        <span className="routine-shade" />
        <span className="routine-copy"><small>{t(routine.tag)}</small><strong>{t(routine.title)}</strong><span>{t(routine.detail)}</span></span>
        <span className="routine-select">{selected === routine.id ? <Check size={18} /> : <ArrowRight size={18} />}</span>
      </Button>)}
    </div>
  </section>;
}