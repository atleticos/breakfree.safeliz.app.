import { useSuspenseQuery } from '@tanstack/react-query';
import { Activity, AlertTriangle, ArrowRight, BookOpen, Utensils, Users, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAccountSettings } from './account-settings';
import { directoryOptions } from './community-data';
import { usageOptions } from './coach-stats';
import { CoachConsultations } from './coach-consultations';
import { followUpMetrics } from './coach-summary-model';
import { useState } from 'react';
import { assistantConsultants, summaryOwnerIds, scopedClients } from './staff-access';
import { FilterCombobox } from './filter-combobox';

export function CoachSummary({ onOpenClients, personal = false, followUpOnly = false }: { onOpenClients: () => void; personal?: boolean; followUpOnly?: boolean }) {
  const { t } = useAccountSettings();
  const { data: directory } = useSuspenseQuery(directoryOptions());
  const [selected, setSelected] = useState('');
  const team = !personal && directory.position === 'asistente';
  const consultants = assistantConsultants(directory.trainers ?? [], directory.trainers?.find(p => p.id === directory.userId)?.country, directory.userId);
  const teamIds = team ? summaryOwnerIds(consultants, selected) : undefined;
  const filter = team && <div className="coach-filters"><FilterCombobox label={t('Consultor')} searchLabel={t('Filtrar por consultor')} allLabel={t('Todos los consultores')} emptyLabel={t('Sin coincidencias')} options={consultants.map(p => ({ value: p.id, label: p.name }))} value={selected} onChange={setSelected} /></div>;
  if (followUpOnly) return <><div className="coach-title"><h1>{t('Seguimiento')}</h1>{filter}</div><FollowUp onOpenClients={onOpenClients} {...(teamIds ? { ownerIds: teamIds } : {})} /></>;
  return <>
    <div className="coach-title"><h1>{t(team ? 'Resumen de consultores' : 'Resumen')}</h1>{filter}</div>
    <Tabs defaultValue="sales" className="coach-summary-tabs">
      <TabsList aria-label={t('Resumen')}>
        <TabsTrigger value="sales"><TrendingUp size={16} />{t('Ventas')}</TabsTrigger>
        <TabsTrigger value="follow-up"><Activity size={16} />{t('Seguimiento')}</TabsTrigger>
      </TabsList>
      <TabsContent value="follow-up"><FollowUp onOpenClients={onOpenClients} {...(teamIds ? { ownerIds: teamIds } : {})} /></TabsContent>
      <TabsContent value="sales">{teamIds ? <CoachConsultations ownerIds={teamIds} readOnly /> : <CoachConsultations />}</TabsContent>
    </Tabs>
  </>;
}

function FollowUp({ onOpenClients, ownerIds }: { onOpenClients: () => void; ownerIds?: string[] }) {
  const { t } = useAccountSettings();
  const { data: directory } = useSuspenseQuery(directoryOptions());
  const { data: usage } = useSuspenseQuery(usageOptions());
  const clients = scopedClients(directory.members ?? [], ownerIds ?? [directory.userId]);
  const consultants = (directory.trainers ?? []).filter(p => ownerIds?.includes(p.id));
  const ids = new Set(clients.map(member => member.id));
  const members = usage.members.filter(member => ids.has(member.id));
  const metrics = followUpMetrics(members);
  const missing = metrics.unknown + clients.length - members.length;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const daily = [
    { title: 'Completaron carga de comida (ayer)', Icon: Utensils },
    { title: 'Completaron actividad física (ayer)', Icon: Activity },
    { title: 'Consumieron contenido educativo (ayer)', Icon: BookOpen },
  ];
  return <div className="coach-follow-up">
    <div className="coach-follow-up-top">
      <article className="coach-card coach-follow-up-card">
        <h2><Users size={20} />{t(ownerIds ? 'Clientes activos del equipo' : 'Mis clientes activos')}</h2>
        <strong>{metrics.active.length}</strong>
        <span className="coach-muted">{t('Actividad en las últimas 48 horas')}</span>
        <Button variant="outline" onClick={onOpenClients}>{t('Ver todos')}<ArrowRight size={16} /></Button>
        {missing > 0 && <small className="coach-muted">{missing} {t('clientes sin actividad verificada')}</small>}
      </article>
      <article className="coach-card coach-follow-up-card coach-follow-up-alert">
        <h2><AlertTriangle size={20} />{t('Alerta de inactividad (48h)')}</h2>
        <strong>{metrics.inactive.length}</strong>
        {metrics.inactive.length ? <ul>{metrics.inactive.map(member => <li key={member.id}><span>{member.name}</span><time>{new Date(member.lastActiveAt ?? member.lastSignInAt ?? '').toLocaleDateString()}</time></li>)}</ul> : <p className="coach-muted">{t('No hay clientes con inactividad de 48 horas.')}</p>}
      </article>
    </div>
    <div className="coach-follow-up-daily">
      {daily.map(({ title, Icon }) => <article className="coach-card coach-follow-up-card" key={title}>
        <h2><Icon size={20} />{t(title)}</h2>
        <time className="coach-muted">{yesterday.toLocaleDateString()}</time>
        <strong aria-label={t('Completados / totales')}>{clients.length === 0 ? '0' : '—'} <span className="coach-muted">/ {clients.length}</span></strong>
        <small className="coach-muted">{clients.length === 0 ? t('Aún no hay clientes asignados.') : t('Sin registros diarios fechados disponibles.')}</small>
      </article>)}
    </div>
    {ownerIds && <><section className="coach-summary-section"><h2>{t('Uso de la app de los consultores')}</h2><div className="team-usage-table"><div className="team-usage-row head"><span>{t('Consultor')}</span><span>{t('Última actividad')}</span><span>{t('Clientes')}</span></div>{consultants.map(p => <div className="team-usage-row" key={p.id}><strong>{p.name}</strong><span>{p.lastActiveAt ? new Date(p.lastActiveAt).toLocaleString() : t('Sin actividad verificada')}</span><span>{clients.filter(c => c.trainerId === p.id).length}</span></div>)}{!consultants.length && <p className="coach-empty">{t('Todavía no hay consultores.')}</p>}</div></section><section className="coach-summary-section"><h2>{t('Uso de la app de los clientes')}</h2><div className="team-usage-table"><div className="team-client-usage-row head"><span>{t('Cliente')}</span><span>{t('Consultor')}</span><span>{t('Última actividad')}</span><span>{t('Días completados')}</span><span>{t('Entrenamientos')}</span></div>{clients.map(c => { const m = members.find(x => x.id === c.id); const last = m?.lastActiveAt ?? m?.lastSignInAt; return <div className="team-client-usage-row" key={c.id}><strong>{c.name}</strong><span>{consultants.find(p => p.id === c.trainerId)?.name ?? '—'}</span><span>{last ? new Date(last).toLocaleString() : t('Sin actividad verificada')}</span><span>{m?.daysCompleted ?? '—'}</span><span>{m?.workouts ?? '—'}</span></div>; })}{!clients.length && <p className="coach-empty">{t('Todavía no hay clientes con estos filtros.')}</p>}</div></section></>}
  </div>;
}