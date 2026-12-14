import { createFileRoute } from '@tanstack/react-router';
import { Program } from '@/components/ces/program';
import { metadata } from '@/components/ces/model';
export const Route=createFileRoute('/_authenticated/cliente/programa')({head:()=>metadata('Mi programa','Mi programa: tu espacio de bienestar en CES / Break Free.'),component:Program});
