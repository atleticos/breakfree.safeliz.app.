import { Suspense } from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CoachLeads } from '@/components/ces/coach-leads';

const mocks = vi.hoisted(() => ({ update: vi.fn(), eq: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ update: mocks.update }) } }));
vi.mock('@/components/ces/community-data', () => ({ directoryOptions: () => ({ queryKey: ['directory'], queryFn: async () => ({ userId: 'coach', trainers: [] }) }), countries: [], countryName: (s: string) => s }));
vi.mock('@/components/ces/account-settings', () => ({ useAccountSettings: () => ({ t: (s: string) => s, settings: { language: 'es' } }) }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });
describe('lead next contact', () => {
  it('preserves the contact reason and date/time when editing an existing lead', async () => {
    const date = new Date(2026, 10, 4, 16, 30).toISOString();
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
    client.setQueryData(['coach', 'leads'], [{ id: 'lead', owner_id: 'coach', name: 'Test lead', contact: '', country: null, source: '', status: 'nuevo', notes: '', score: 3, meeting_place: '', next_action: 'Confirmar evaluación', next_action_at: date, contact_method: '', last_contact_at: null }]);
    client.setQueryData(['directory'], { userId: 'coach', trainers: [] });
    mocks.update.mockReturnValue({ eq: mocks.eq }); mocks.eq.mockResolvedValue({ error: { message: 'stop refetch' } });
    render(<QueryClientProvider client={client}><Suspense><CoachLeads /></Suspense></QueryClientProvider>);
    fireEvent.click(await screen.findByRole('button', { name: 'Editar' }));
    expect(screen.getByRole('textbox', { name: 'Motivo del contacto' })).toHaveValue('Confirmar evaluación');
    expect(screen.getByLabelText('Hora del próximo contacto')).toHaveValue('16:30');
    fireEvent.change(screen.getByRole('textbox', { name: 'Motivo del contacto' }), { target: { value: 'Revisar propuesta' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar lead' }));
    await waitFor(() => expect(mocks.update).toHaveBeenCalledWith(expect.objectContaining({ next_action: 'Revisar propuesta', next_action_at: date })));
    expect(mocks.eq).toHaveBeenCalledWith('id', 'lead');
  });
});