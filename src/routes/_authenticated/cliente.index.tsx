import {createFileRoute} from '@tanstack/react-router';
import {Program} from '@/components/ces/program';
import {metadata} from '@/components/ces/model';
export const Route=createFileRoute('/_authenticated/cliente/')({head:()=>metadata('Mi espacio','Tu programa personal de salud y entrenamiento.'),component:Program});
