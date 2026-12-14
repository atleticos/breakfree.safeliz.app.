import { useEffect, useRef, useState } from 'react';
import { BookOpen, Check } from 'lucide-react';
import medalCheck from '@/assets/medals/medal-check.webp';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useAccountSettings } from './account-settings';
import { DailyProgressProvider, useCES } from './provider';
import { programContentFor } from './program-content';
import { dayKey } from './daily-model';
import { WeekAccessProvider, useWeekAccess } from './week-access';
import { localDayStamp, programPosition } from './program-motivation';

/** Same gold coin for every daily tip: a 3D check minted into the medal. */
function AdviceMedal({ size = 58 }: { size?: number }) {
  return <img className="advice-medal" src={medalCheck} alt="" aria-hidden="true" width={size} height={size} loading="lazy" decoding="async" draggable={false} />;
}

export function AdviceDialog({ week, day, open, onOpenChange }: { week: number; day: number; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { t } = useAccountSettings();
  const { progress, update } = useCES();
  const content = programContentFor(week, day);
  const marker = 1000 + content.absoluteDay;
  const read = progress.lessons.includes(marker);
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="daily-advice-dialog">
    <div className="advice-visual"><AdviceMedal/><span>{t('Día')} {content.absoluteDay}</span></div>
    <DialogTitle>{t(content.title)}</DialogTitle>
    <DialogDescription className="sr-only">{t('Semana')} {week} · {t('Día')} {content.absoluteDay}</DialogDescription>
    <p>{t(content.summary)}</p>
    <Button variant="outline" className="advice-read-button" onClick={() => { if (!read) update({ lessons: [...progress.lessons, marker] }); onOpenChange(false); }}><Check size={16}/>{t('Consejo leído')}</Button>
  </DialogContent></Dialog>;
}

export function DailyAdvice({ week, day }: { week: number; day: number }) {
  const { t } = useAccountSettings();
  const [open, setOpen] = useState(false);
  const content = programContentFor(week, day);
  return <><div className="daily-advice-banner"><AdviceMedal size={36}/><div><span className="eyebrow">{t('Día')} {content.absoluteDay}</span><h2>{t(content.title)}</h2><p>{t(content.summary)}</p></div><Button variant="outline" onClick={() => setOpen(true)}><BookOpen size={16}/>{t('Leer el consejo completo')}</Button></div><AdviceDialog week={week} day={day} open={open} onOpenChange={setOpen}/></>;
}

export function DailyWelcome() { return <WeekAccessProvider><WelcomeOnFirstAction/></WeekAccessProvider>; }
function WelcomeOnFirstAction() {
  const { user, loaded } = useCES();
  const { ready } = useAccountSettings();
  const { access, loading } = useWeekAccess();
  const [position, setPosition] = useState<{ week: number; day: number } | null>(null);
  const shown = useRef('');
  useEffect(() => { setPosition(null); }, [user?.id]);
  useEffect(() => {
    if (!user || !loaded || !ready || loading || !access.length) return;
    const id = user.id;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const firstAction = (event: Event) => {
      if (event instanceof KeyboardEvent && ['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) return;
      if (document.querySelector('.onboard')) return; // the initial questions come first
      const now = new Date(); const stamp = `${id}:${localDayStamp(now)}`; const key = `breakfree-daily-advice:${id}`;
      if (shown.current === stamp) return;
      try { if (localStorage.getItem(key) === localDayStamp(now)) return; } catch {}
      shown.current = stamp;
      try { localStorage.setItem(key, localDayStamp(now)); } catch {}
      const current = programPosition(access, now);
      timer = setTimeout(() => setPosition(current), 0);
    };
    document.addEventListener('pointerdown', firstAction);
    document.addEventListener('keydown', firstAction);
    return () => { document.removeEventListener('pointerdown', firstAction); document.removeEventListener('keydown', firstAction); if (timer) clearTimeout(timer); };
  }, [user?.id, loaded, ready, loading, access]);
  return position ? <DailyProgressProvider day={dayKey(position.week, position.day)}><AdviceDialog week={position.week} day={position.day} open onOpenChange={open => { if (!open) setPosition(null); }}/></DailyProgressProvider> : null;
}
