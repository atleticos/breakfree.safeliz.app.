import { useState } from 'react';
import { Activity, Clock3, Flame, MessageCircle, MoreVertical, PauseCircle, Pencil, Trash2, Zap } from 'lucide-react';
import { ClientManageDialog, type ManageMode } from './client-manage';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useAccountSettings } from './account-settings';
import { categorize, type UsageMember } from './coach-stats';

export function clientLastConnection(metrics?: UsageMember): string | null {
  const dates = [metrics?.lastActiveAt, metrics?.lastSignInAt].filter((value): value is string => !!value && Number.isFinite(Date.parse(value)));
  return dates.sort((a, b) => Date.parse(b) - Date.parse(a))[0] ?? null;
}
export function CoachClientCard({ memberId, name, country, trainer, metrics, loading, onHistory }: {
  memberId?: string; name: string; country: string; trainer: string; metrics?: UsageMember | undefined; loading?: boolean; onHistory: () => void;
}) {
  const { t, settings } = useAccountSettings();
  const [details, setDetails] = useState(false);
  const [manage, setManage] = useState<ManageMode>(null);
  const last = clientLastConnection(metrics);
  const category = metrics && last ? categorize({ ...metrics, lastActiveAt: last }) : null;
  const tone = category === 'Inactivo' ? 'danger' : category === 'En riesgo' ? 'warning' : category ? 'healthy' : 'unknown';
  const unavailable = t(loading ? 'Cargando…' : 'No disponible');
  const date = last ? new Intl.DateTimeFormat(settings.language, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(last)) : unavailable;
  return <article className="coach-client-card coach-row client-row">
    <div className="coach-person min-w-0"><span className="coach-avatar small shrink-0" aria-hidden="true">{name.slice(0, 1)}</span><div className="min-w-0"><h2>{name}</h2><p>{country} · {trainer}</p></div></div>
    <div className="coach-client-engagement">
      <span className="coach-client-last"><Clock3 size={14} /><span className="coach-client-last-label">{t('Última conexión')}</span><strong>{date}</strong></span>
      <span className={`coach-client-retention ${tone}`} aria-label={`${t('Retención')}: ${t(category ?? 'Sin datos')}`}><i aria-hidden="true" />{t(category ?? 'Sin datos')}</span>
    </div>
    <dl className="coach-client-metrics">
      <div><dt><Zap size={15} />XP</dt><dd>{unavailable}</dd></div>
      <div><dt><Flame size={15} />{t('Racha actual')}</dt><dd>{unavailable}</dd></div>
      <div><dt><MessageCircle size={15} />{t('Sin leer')}</dt><dd>{unavailable}</dd></div>
    </dl>
    <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="coach-client-menu-trigger" aria-label={`${t('Opciones del cliente')}: ${name}`} title={t('Opciones del cliente')}><MoreVertical size={20} /></Button></DropdownMenuTrigger><DropdownMenuContent align="end" className="shadow-none max-w-[calc(100vw-32px)]">{memberId && <DropdownMenuItem onSelect={() => setManage('edit')}><Pencil />{t('Editar')}</DropdownMenuItem>}<DropdownMenuItem onSelect={onHistory}><Activity />{t('Abrir expediente')}</DropdownMenuItem>{memberId && <><DropdownMenuItem onSelect={() => setManage('pause')}><PauseCircle />{t('Pausar')}</DropdownMenuItem><DropdownMenuItem className="text-destructive" onSelect={() => setManage('delete')}><Trash2 />{t('Eliminar')}</DropdownMenuItem></>}</DropdownMenuContent></DropdownMenu>
    <Dialog open={details} onOpenChange={setDetails}><DialogContent className="coach-client-details"><DialogTitle>{name}</DialogTitle><DialogDescription>{t('Detalles del cliente')}</DialogDescription><dl className="coach-client-detail-list">
      {[[t('País'), country], [t('Coach'), trainer], [t('Última conexión'), date], [t('Retención'), t(category ?? 'Sin datos')], [t('Días completados'), metrics?.daysCompleted ?? unavailable], [t('Entrenamientos registrados'), metrics?.workouts ?? unavailable], [t('Semana'), metrics?.week ?? unavailable], [t('Mensajes enviados'), metrics?.messages ?? unavailable]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl><Button variant="outline" onClick={() => { setDetails(false); onHistory(); }}><Activity size={16} />{t('Ver historial')}</Button></DialogContent></Dialog>
    {memberId && <ClientManageDialog memberId={memberId} name={name} mode={manage} onClose={() => setManage(null)} />}
  </article>;
}
