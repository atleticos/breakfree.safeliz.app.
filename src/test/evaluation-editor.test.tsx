import {render,screen,fireEvent,waitFor,cleanup} from '@testing-library/react';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import {afterEach,describe,it,expect,vi} from 'vitest';
const fixtures=vi.hoisted(()=>({saved:vi.fn(),create:vi.fn(),read:vi.fn(),sign:vi.fn()}));
vi.mock('@tanstack/react-start',()=>({useServerFn:(f:unknown)=>f}));
vi.mock('@/lib/evaluation.functions',()=>({readDossier:fixtures.read,createEvaluation:fixtures.create,saveEvaluation:fixtures.saved,signConsent:fixtures.sign}));
vi.mock('@/components/ces/wellness-data',()=>({useWellnessEntries:()=>({data:[]})}));
vi.mock('@/components/ces/provider',()=>({useCES:()=>({name:'Consultor de prueba'})}));
vi.mock('@/components/ces/workout-history',()=>({WorkoutHistory:()=>null}));
vi.mock('@/components/ces/metric-recorder',()=>({MetricRecorder:()=>null}));
import {ClientDossier} from '@/components/ces/client-dossier';
const evaluation={id:'00000000-0000-4000-8000-000000000001',member_id:'00000000-0000-4000-8000-000000000002',owner_id:'00000000-0000-4000-8000-000000000003',status:'completed',step:8,data:{},starts_at:null,place:'',revision:1,created_at:'2026-12-01T12:00:00Z',updated_at:'2026-12-01T12:00:00Z'};
const consent={id:'consent',evaluation_id:evaluation.id,signer_name:'Cliente',signed_at:evaluation.created_at,client_signature:[[[0.1,0.1],[0.2,0.2]]],consultant_signature:[[[0.1,0.1],[0.2,0.2]]]};
afterEach(cleanup);
describe('evaluation editor workflow',()=>{
 it('editing and saving a completed evaluation preserves completion',async()=>{
 fixtures.read.mockResolvedValue({evaluations:[evaluation],consents:[consent]});fixtures.saved.mockImplementation(async({data})=>({...evaluation,revision:data.revision+1,status:data.complete?'completed':'draft',data:data.fields}));
 const qc=new QueryClient({defaultOptions:{queries:{retry:false}}});render(<QueryClientProvider client={qc}><ClientDossier memberId={evaluation.member_id} name="Cliente de prueba"/></QueryClientProvider>);
 const open=await screen.findByRole('button',{name:/Abrir \/ editar/});fireEvent.click(open);
 await screen.findByRole('heading',{name:'Materiales / Plan elegido'});
 fireEvent.change(screen.getByLabelText('Plan elegido'),{target:{value:'Plan de prueba'}});
 fireEvent.click(screen.getByRole('button',{name:/^Guardar paso$/}));
 await waitFor(()=>expect(fixtures.saved).toHaveBeenCalled());expect(fixtures.saved.mock.calls.at(-1)?.[0].data.complete).toBe(true);
 });
});
