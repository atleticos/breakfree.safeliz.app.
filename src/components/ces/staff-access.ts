export type StaffPerson = { id: string; position?: string | null; country?: string | null; extraPositions?: string[] };

// The directory is already authorized by the server; narrow it further for team views.
export function assistantConsultants<T extends StaffPerson>(people: T[], country: string | null | undefined, excludeId?: string): T[] {
  return country ? people.filter(p => p.position === 'consultor' && p.country === country && p.id !== excludeId) : [];
}

export function summaryOwnerIds(consultants: StaffPerson[], selected: string): string[] {
  return consultants.filter(p => !selected || p.id === selected).map(p => p.id);
}

export function scopedClients<T extends { trainerId: string | null }>(clients: T[], owners: string[]): T[] {
  return clients.filter(c => c.trainerId !== null && owners.includes(c.trainerId));
}

export function assistantLeads<T extends { owner_id: string }>(leads: T[], me: string | undefined, owners: string[], section: string, selected: string): T[] {
  return leads.filter(l => section === 'personal' ? l.owner_id === me : owners.includes(l.owner_id) && (!selected || l.owner_id === selected));
}

export function staffViewAllowed(position: string | null | undefined, view: string): boolean {
  if (view === 'cuenta') return true;
  if (view === 'metas' || view === 'evaluaciones') return ['consultor','asistente','administrador','gerente','gestor_control'].includes(position ?? '');
  if (view === 'stock' || view === 'certificacion') return ['asistente','administrador','gerente'].includes(position ?? '');
  if (view === 'coordinacion') return ['administrador','gerente','gestor_control'].includes(position ?? '');
  if (view === 'chat') return position !== 'asistente';
  if (position === 'gerente') return true;
  if (position === 'asistente') return ['resumen', 'clientes', 'consultores', 'leads', 'progreso', 'staff', 'calendario', 'crear'].includes(view);
  if (position === 'administrador') return ['resumen', 'estadisticas', 'clientes', 'consultores', 'leads', 'staff', 'calendario', 'recursos', 'notificaciones', 'membresias', 'webshop', 'pagos', 'permisos', 'crear'].includes(view);
  if (position === 'gestor_control') return ['resumen', 'clientes', 'consultores', 'gestor', 'soporte'].includes(view);
  return ['resumen', 'mis-clientes', 'leads', 'comunidad', 'progreso', 'retos', 'calendario', 'asignaciones', 'crear'].includes(view);
}

export function canViewStatistics(position: string | null | undefined): boolean {
  return position === 'gerente' || position === 'administrador';
}