import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CoachConsultations } from '@/components/ces/coach-consultations';

const mocks = vi.hoisted(() => ({ inFilter: vi.fn(), eqFilter: vi.fn(), order: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  auth: { getUser: async () => ({data:{user:{id:'assistant'}}}) },
  from: () => ({select: () => ({in: mocks.inFilter, eq: mocks.eqFilter})}),
} }));
vi.mock('@/components/ces/account-settings', () => ({ useAccountSettings: () => ({t:(s:string)=>s, settings:{language:'es',monthlySalesGoal:10}, ready:true, saveSettings:vi.fn()}) }));
afterEach(() => {cleanup();vi.clearAllMocks();});
describe('assistant sales overview', () => {
  it('reads only authorized consultants, combines their totals and hides editing', async () => {
    mocks.inFilter.mockReturnValue({order:mocks.order});
    mocks.order.mockResolvedValue({data:[{id:'1',owner_id:'coach-a',client:'A',place:'',consulted_on:'2026-10-12',status:'venta',kit:''},{id:'2',owner_id:'coach-b',client:'B',place:'',consulted_on:'2026-10-12',status:'no_vendido',kit:''}],error:null});
    const queryClient=new QueryClient({defaultOptions:{queries:{retry:false}}});
    render(<QueryClientProvider client={queryClient}><CoachConsultations ownerIds={['coach-a','coach-b']} readOnly /></QueryClientProvider>);
    expect(await screen.findByText('50%')).toBeVisible();
    expect(mocks.inFilter).toHaveBeenCalledWith('owner_id',['coach-a','coach-b']);
    expect(mocks.eqFilter).not.toHaveBeenCalled();
    expect(screen.getByText('20')).toBeVisible();
    expect(screen.queryByRole('button',{name:'Añadir'})).toBeNull();
    expect(screen.queryByRole('button',{name:'Eliminar'})).toBeNull();
  });
});