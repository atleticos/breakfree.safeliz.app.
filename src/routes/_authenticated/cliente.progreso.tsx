import { createFileRoute } from '@tanstack/react-router';
import { BodyMetrics } from '@/components/ces/body-metrics';
import { metadata } from '@/components/ces/model';
export const Route=createFileRoute('/_authenticated/cliente/progreso')({head:()=>metadata('Mi progreso','Mi progreso: tu espacio de bienestar en CES / Break Free.'),component:BodyMetrics});
