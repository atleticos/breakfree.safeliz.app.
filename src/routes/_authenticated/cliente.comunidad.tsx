import { createFileRoute, useRouter } from '@tanstack/react-router';
import { Community } from '@/components/ces/community';
import { directoryOptions } from '@/components/ces/community-data';
import { metadata } from '@/components/ces/model';
function CommunityError() { const router = useRouter(); return <div role="alert" style={{ padding: 24, textAlign: 'center' }}><p>No se pudo abrir la comunidad. Revisa tu conexión y vuelve a intentarlo.</p><button type="button" className="pill" onClick={() => router.invalidate()}>Reintentar</button></div>; }
export const Route=createFileRoute('/_authenticated/cliente/comunidad')({loader:({context})=>context.queryClient.ensureQueryData(directoryOptions()),head:()=>metadata('Comunidad internacional','Comparte tus logros en la comunidad internacional, tu país y conversa en privado con tu consultor de Estilo de Vida de Break Free.'),component:Community,errorComponent:CommunityError,notFoundComponent:()=> <p>Comunidad no encontrada.</p>});
