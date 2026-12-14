import { describe, expect, it } from 'vitest';
import { canManageConsultant, canChangeConsultantCountry } from '../lib/consultant-permissions';

const base = { callerRole: 'staff', isController: true, seesAll: false, targetRole: 'staff', targetPosition: 'consultor' };

describe('consultant editing permissions', () => {
  it('allows the control manager to edit a consultant', () => {
    expect(canManageConsultant(base)).toBe(true);
  });
  it('allows managers and global administrators to edit a consultant', () => {
    expect(canManageConsultant({ ...base, isController: false, seesAll: true })).toBe(true);
    expect(canManageConsultant({ ...base, callerRole: 'admin', isController: false, seesAll: true })).toBe(true);
  });
  it('denies other staff and unauthenticated callers', () => {
    expect(canManageConsultant({ ...base, isController: false })).toBe(false);
    expect(canManageConsultant({ ...base, callerRole: null })).toBe(false);
  });
  it('cannot edit clients, managers or other staff positions', () => {
    expect(canManageConsultant({ ...base, targetRole: 'user' })).toBe(false);
    expect(canManageConsultant({ ...base, targetRole: 'admin' })).toBe(false);
    expect(canManageConsultant({ ...base, targetPosition: 'gerente' })).toBe(false);
    expect(canManageConsultant({ ...base, targetPosition: 'asistente' })).toBe(false);
  });
  const assistant = { ...base, isController: false, isAssistant: true, callerId: 'assistant', targetId: 'consultor', callerCountry: 'ES', targetCountry: 'ES', targetExtras: [] };
  it('allows assistant editing only within their trusted consultant team', () => {
    expect(canManageConsultant(assistant)).toBe(true);
    expect(canManageConsultant({ ...assistant, targetCountry: 'AR' })).toBe(false);
    expect(canManageConsultant({ ...assistant, callerCountry: null })).toBe(false);
    expect(canManageConsultant({ ...assistant, targetId: 'assistant' })).toBe(false);
    expect(canManageConsultant({ ...assistant, targetPosition: 'asistente' })).toBe(false);
  });
  it('prevents assistants taking over accounts with privileged extra positions', () => {
    for (const extra of ['gerente', 'administrador', 'gestor_control', 'asistente', 'marketing']) expect(canManageConsultant({ ...assistant, targetExtras: [extra] })).toBe(false);
  });
  it('prevents assistants moving consultants out of their country', () => {
    expect(canChangeConsultantCountry(false, 'ES', 'ES')).toBe(true);
    expect(canChangeConsultantCountry(false, 'ES', 'AR')).toBe(false);
    expect(canChangeConsultantCountry(false, 'ES', '')).toBe(false);
    expect(canChangeConsultantCountry(true, 'ES', 'AR')).toBe(true);
  });
});
