import { useState } from 'react';
import { ShieldCheck, ChartNoAxesCombined } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useCES } from './provider';
import { useAccountSettings } from './account-settings';
import { WeekAccessProvider } from './week-access';
import { ProgramDays } from './program-days';
import { WeeklyResources, type WeeklyResourceMode } from './weekly-resources';

export function WeekActivities({ week }: { week: number }) {
  const { name } = useCES();
  const { t } = useAccountSettings();
  const [resource, setResource] = useState<WeeklyResourceMode | null>(null);
  return <WeekAccessProvider><section className="week-activities-page">
    <h1 className="week-activities-title">{name}<small>{t('Semana')} {week}</small></h1>
    <ProgramDays week={week} key={week}/>
    <div className="week-resource-actions">
      <Button variant="outline" onClick={() => setResource('medical')}><ShieldCheck size={17}/>{t('Consejo médico')}</Button>
      <Button variant="outline" onClick={() => setResource('summary')}><ChartNoAxesCombined size={17}/>{t('Infografía resumen de la semana')}</Button>
    </div>
    <Dialog open={resource !== null} onOpenChange={open => { if (!open) setResource(null); }}>
      <DialogContent className={resource === 'summary' ? 'day-activity-dialog infographic-dialog' : 'day-activity-dialog reading-fullscreen'}>
        <DialogTitle className={resource === 'summary' ? 'sr-only' : undefined}>{t(resource === 'medical' ? 'Consejo médico' : 'Infografía resumen de la semana')}</DialogTitle>
        <DialogDescription className={resource === 'summary' ? 'sr-only' : undefined}>{t('Semana')} {week}</DialogDescription>
        {resource && <WeeklyResources week={week} mode={resource}/>}
      </DialogContent>
    </Dialog>
  </section></WeekAccessProvider>;
}
