import {render,screen,fireEvent,waitFor,cleanup} from '@testing-library/react';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import {afterEach,describe,it,expect,vi} from 'vitest';
const fixtures=vi.hoisted(()=>({move:vi.fn(),advance:vi.fn(),position:'gerente'}));
vi.mock('@tanstack/react-start',()=>({useServerFn:(f:unknown)=>f}));
vi.mock('@tanstack/react-router',()=>({useNavigate:()=>vi.fn(),useSearch:()=>({})}));
vi.mock('@/components/ces/community-data',()=>({directoryOptions:()=>({queryKey:['directory'],queryFn:async()=>({position:fixtures.position,members:[],trainers:[]})}),countryName:(c:string)=>c,countries:['ES']}));
vi.mock('@/lib/staff-operations.functions',()=>({
 readStock:async()=>({items:[{id:'item-1',title:'Libro',sku:'LIB',country:'ES',location:'Centro',quantity:3,low_threshold:5}],movements:[]}),createStockItem:vi.fn(),moveStock:fixtures.move,
 readCertifications:async()=>({candidates:[{user_id:'candidate-1',country:'ES',completed_steps:1,details:{}}],events:[]}),enrollCandidate:vi.fn(),certifyStep:fixtures.advance,readCoordination:async()=>'',saveCoordination:vi.fn()
}));
import {StockPanel,CertificationPanel} from '@/components/ces/staff-operations';
function show(ui:React.ReactNode){const q=new QueryClient({defaultOptions:{queries:{retry:false}}});render(<QueryClientProvider client={q}>{ui}</QueryClientProvider>);}
afterEach(()=>{cleanup();vi.clearAllMocks();fixtures.position='gerente';});
describe('staff stock and candidate workflows',()=>{
 it('sends the exact signed movement and reason rather than overwriting stock',async()=>{fixtures.move.mockResolvedValue({ok:true});show(<StockPanel/>);fireEvent.click(await screen.findByRole('button',{name:'Entrada / salida / asignación'}));fireEvent.change(screen.getByLabelText('Unidades (positivo entrada, negativo salida)'),{target:{value:'-2'}});fireEvent.change(screen.getByLabelText('Motivo'),{target:{value:'Entrega de libros'}});fireEvent.click(screen.getByRole('button',{name:'Registrar movimiento'}));await waitFor(()=>expect(fixtures.move.mock.calls[0]?.[0]).toEqual({data:{itemId:'item-1',quantity:-2,reason:'Entrega de libros',memberId:null}}));});
 it('allows management to validate only the next stage with their evidence',async()=>{fixtures.advance.mockResolvedValue({ok:true});show(<CertificationPanel/>);fireEvent.change(await screen.findByLabelText('Evidencia / validación de Ficha'),{target:{value:'Ficha revisada'}});fireEvent.click(screen.getByRole('button',{name:'Validar Ficha'}));await waitFor(()=>expect(fixtures.advance.mock.calls[0]?.[0]).toEqual({data:{userId:'candidate-1',step:2,notes:'Ficha revisada'}}));});
 it('lets assistants inspect candidate progress without offering validation',async()=>{fixtures.position='asistente';show(<CertificationPanel/>);await screen.findByText('2. Ficha');expect(screen.queryByRole('button',{name:'Validar Ficha'})).not.toBeInTheDocument();expect(screen.queryByRole('heading',{name:'Inscribir candidato'})).not.toBeInTheDocument();});
});
