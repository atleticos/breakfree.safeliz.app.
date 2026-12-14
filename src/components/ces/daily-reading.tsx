import { useState } from 'react';
import { ArrowLeft, BookOpen, Check, Sparkles, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAccountSettings } from './account-settings';
import { useCES } from './provider';
import { programContentFor } from './program-content';
import { weekCovers } from './week-magazines';

export const ANSWER_XP = 10;
export const answerMarker = (i: number) => -100 - i;

export function DailyReading({ week, day, onBack }: { week: number; day: number; onBack?: () => void }) {
  const { t } = useAccountSettings();
  const { progress, update } = useCES();
  const content = programContentFor(week, day);
  const [coin, setCoin] = useState(0);
  const lessonId = 1000 + content.absoluteDay;
  const read = progress.lessons.includes(lessonId);
  const questions = (title: string) => [`${t('¿Qué idea de')} «${t(title)}» ${t('vas a aplicar hoy?')}`, t('¿Qué obstáculo podría aparecer y cómo lo vas a resolver?'), t('Del 1 al 10, ¿cuán comprometido/a te sientes hoy y por qué?')];
  return <section className="daily-reading">
    {coin > 0 && <div key={coin} className="answer-coin" role="status"><span>🪙</span>+{ANSWER_XP} XP</div>}
    <header className="reading-cover">{onBack && <button type="button" className="reading-back" aria-label={t('Volver')} onClick={onBack}><ArrowLeft size={26} strokeWidth={2.25}/></button>}<img src={weekCovers[(week - 1) % weekCovers.length]} alt={t('Revista BREAK FREE de la semana')} /><div><h2>{t(content.title)}</h2><div className="reading-cover-chips"><span>{t('Semana')} {week} · {t('Día')} {day}</span><span><Zap size={13}/> +{ANSWER_XP} XP {t('por respuesta')}</span></div></div></header>
    <div className="reflection-intro"><h3>{t('Preguntas clave del día')}</h3><p>{t(content.summary)}</p></div>
    <div className="day-reflection">{questions(content.title).map((q, i) => { const done = progress.lessons.includes(answerMarker(i)); return <label key={i} className={done ? 'answered' : ''}><span className="reflection-q"><b>{done ? <Check size={14}/> : i + 1}</b>{q}</span><textarea defaultValue={progress.answers?.[i] ?? ''} maxLength={1000} placeholder={t('Escribe tu respuesta')} onBlur={e => { const value = e.target.value; if ((progress.answers?.[i] ?? '') === value) return; const answers = [...(progress.answers ?? [])]; answers[i] = value; const reward = value.trim().length >= 3 && !done; if (reward) { setCoin(c => c + 1); setTimeout(() => setCoin(0), 1800); } update(reward ? { answers, xp: progress.xp + ANSWER_XP, lessons: [...progress.lessons, answerMarker(i)] } : { answers }); }} /></label>; })}<small>{t('Cada respuesta suma puntos en la liga de la constancia semanal.')}</small></div>
    <Button variant={read ? 'outline' : 'default'} disabled={read} onClick={() => update({ lessons: [...progress.lessons, lessonId] })}>
      {read ? <Check size={16}/> : <Sparkles size={16}/>} {t(read ? 'Leído' : 'Marcar como leído')}
    </Button>
  </section>;
}