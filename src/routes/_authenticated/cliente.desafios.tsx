import { createFileRoute } from '@tanstack/react-router';
import { ConstancyLeague } from '@/components/ces/community';
import { metadata } from '@/components/ces/model';

export const Route = createFileRoute('/_authenticated/cliente/desafios')({
  head: () => metadata('Desafíos', 'Consulta la liga semanal de la constancia de Break Free: el podio, tu puesto y los puntos de esta semana.'),
  component: ConstancyLeague,
});
