import { describe, expect, it } from 'vitest';
import { assistantConsultants, assistantLeads, canViewStatistics, scopedClients, staffViewAllowed, summaryOwnerIds } from '@/components/ces/staff-access';

const people = [{ id: 'assistant', position: 'asistente', country: 'ES' }, { id: 'c1', position: 'consultor', country: 'ES' }, { id: 'c2', position: 'consultor', country: 'ES' }, { id: 'other', position: 'consultor', country: 'AR' }];
describe('assistant team supervision', () => {
  it('denies assistant interaction, coach tools and control desk', () => {
    for (const view of ['comunidad', 'chat', 'soporte', 'planes', 'editor', 'asignaciones', 'comidas', 'retos', 'gestor']) expect(staffViewAllowed('asistente', view)).toBe(false);
    expect(staffViewAllowed('gerente', 'planes')).toBe(true);
    expect(staffViewAllowed('administrador', 'planes')).toBe(false);
  });
  it('limits assistant management to staff and calendar', () => {
    expect(staffViewAllowed('asistente', 'staff')).toBe(true);
    expect(staffViewAllowed('asistente', 'calendario')).toBe(true);
    for (const view of ['recursos', 'notificaciones', 'membresias', 'webshop', 'pagos', 'permisos']) expect(staffViewAllowed('asistente', view)).toBe(false);
  });
  it('uses only consultants of the assistant country and fails closed without country', () => {
    expect(assistantConsultants(people, 'ES').map(p => p.id)).toEqual(['c1', 'c2']);
    expect(assistantConsultants(people, null)).toEqual([]);
  });
  it('excludes personal sales and filters one consultant without accepting foreign ids', () => {
    const team = assistantConsultants(people, 'ES');
    expect(summaryOwnerIds(team, '')).toEqual(['c1', 'c2']);
    expect(summaryOwnerIds(team, 'c2')).toEqual(['c2']);
    expect(summaryOwnerIds(team, 'other')).toEqual([]);
    expect(assistantConsultants([...people, { id: 'self', position: 'consultor', country: 'ES' }], 'ES', 'self').map(p => p.id)).toEqual(['c1', 'c2']);
  });
  it('follows all team clients or one consultant without unrelated clients', () => {
    const clients = [{ trainerId: 'c1' }, { trainerId: 'c2' }, { trainerId: 'other' }, { trainerId: null }];
    expect(scopedClients(clients, ['c1', 'c2'])).toEqual(clients.slice(0, 2));
    expect(scopedClients(clients, ['c2'])).toEqual([{ trainerId: 'c2' }]);
  });
  it('separates personal and consultant leads and applies the selected consultant', () => {
    const leads = [{ owner_id: 'assistant' }, { owner_id: 'c1' }, { owner_id: 'c2' }, { owner_id: 'other' }];
    expect(assistantLeads(leads, 'assistant', ['c1', 'c2'], 'personal', '')).toEqual([{ owner_id: 'assistant' }]);
    expect(assistantLeads(leads, 'assistant', ['c1', 'c2'], 'team', '')).toEqual(leads.slice(1, 3));
    expect(assistantLeads(leads, 'assistant', ['c1', 'c2'], 'team', 'c2')).toEqual([{ owner_id: 'c2' }]);
    expect(assistantLeads(leads, 'assistant', ['c1', 'c2'], 'team', 'other')).toEqual([]);
  });
  it('makes statistics directly available to managers and administrators only', () => {
    expect(canViewStatistics('gerente')).toBe(true);
    expect(canViewStatistics('administrador')).toBe(true);
    for (const position of ['asistente', 'consultor', 'marketing', 'gestor_control']) expect(canViewStatistics(position)).toBe(false);
  });
});
describe('account inbox', () => {
  it('opens for staff except assistants', () => {
    for (const p of ['consultor', 'marketing', 'administrador', 'gestor_control', 'gerente']) expect(staffViewAllowed(p, 'chat')).toBe(true);
    expect(staffViewAllowed('asistente', 'chat')).toBe(false);
  });
});
