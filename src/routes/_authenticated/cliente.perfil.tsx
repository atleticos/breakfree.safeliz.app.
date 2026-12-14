import {createFileRoute} from '@tanstack/react-router';
import {Profile} from '@/components/ces/profile';
import {metadata} from '@/components/ces/model';
export const Route=createFileRoute('/_authenticated/cliente/perfil')({head:()=>metadata('Mi perfil','Tus datos personales, preferencias y fotos privadas.'),component:Profile});
