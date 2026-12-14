import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CoachClientCard, clientLastConnection } from '../components/ces/coach-client-card';
import type { UsageMember } from '../components/ces/coach-stats';
vi.mock('../components/ces/account-settings', () => ({ useAccountSettings: () => ({ t: (s: string) => s, settings: { language: 'es' } }) }));
vi.mock('../components/ces/coach-stats', () => ({ categorize: (m: UsageMember) => {
  const idle = (Date.now() - Date.parse(m.lastActiveAt ?? '')) / 86400000;
  return idle > 21 ? 'Inactivo' : idle > 7 ? 'En riesgo' : 'Activo';
} }));
afterEach(cleanup);
const metrics: UsageMember = { id:'member',name:'Cliente',country:'ES',trainerId:'coach',joinedAt:'2026-01-01',lastActiveAt:new Date().toISOString(),lastSignInAt:null,sex:null,birthDate:null,daysCompleted:12,workouts:9,week:3,posts:2,messages:18,purchases:1 };
describe('Coach client cards', () => {
  it('uses the most recent valid connection without substituting signup time', () => {
    expect(clientLastConnection({...metrics,lastActiveAt:'2026-01-01',lastSignInAt:'2026-02-01'})).toBe('2026-02-01');
    expect(clientLastConnection({...metrics,lastActiveAt:'invalid',lastSignInAt:null})).toBeNull();
  });
  it('shows retention without fabricating XP, streaks or unread counts', () => {
    render(<CoachClientCard name="Cliente" country="España" trainer="Coach" metrics={metrics} onHistory={vi.fn()}/>);
    expect(screen.getByLabelText('Retención: Activo')).toBeVisible();
    expect(screen.getAllByText('No disponible')).toHaveLength(3);
    expect(screen.queryByText('18')).toBeNull();
    expect(screen.getByRole('button', {name:'Opciones del cliente: Cliente'})).toBeVisible();
  });
  it('does not show green retention when there is no recorded connection', () => {
    render(<CoachClientCard name="Cliente" country="—" trainer="—" onHistory={vi.fn()}/>);
    expect(screen.getByLabelText('Retención: Sin datos')).toBeVisible();
  });
});