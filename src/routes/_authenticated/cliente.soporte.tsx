import { createFileRoute } from '@tanstack/react-router';
import { TechnicalSupport } from '@/components/ces/technical-support';
import { metadata } from '@/components/ces/model';

export const Route = createFileRoute('/_authenticated/cliente/soporte')({
  head: () => metadata('Soporte técnico', 'Contacta con el equipo técnico de Break Free por WhatsApp o envía un reporte sobre la app.'),
  component: TechnicalSupport,
});