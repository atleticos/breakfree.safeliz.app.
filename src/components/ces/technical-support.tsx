import { Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAccountSettings } from './account-settings';
import { useCES } from './provider';
import { SupportContact } from './support-contact';
import { SupportReport } from './support';

export function TechnicalSupport() {
  const { t } = useAccountSettings();
  const { name } = useCES();
  return <>
    <div className="flex items-center gap-3 mb-6"><Button asChild variant="outline" size="icon"><Link to="/cliente" aria-label={t('Volver')}><ArrowLeft size={20} /></Link></Button><h1 className="text-2xl font-bold">{t('Soporte técnico')}</h1></div>
    <SupportContact />
    <SupportReport name={name} />
  </>;
}