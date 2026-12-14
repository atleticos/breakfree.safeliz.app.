import { createFileRoute } from '@tanstack/react-router';
import { WeekActivities } from '@/components/ces/week-activities';
import { metadata } from '@/components/ces/model';

export const Route = createFileRoute('/_authenticated/cliente/programa-semana/$week')({
  head: ({ params }) => metadata(`Semana ${params.week} · Mi programa`, `Actividades, hábitos y lecturas de la semana ${params.week} de CES / Break Free.`),
  component: WeekPage,
});
function WeekPage() {
  const { week } = Route.useParams();
  const number = Number(week);
  if (!Number.isInteger(number) || number < 1 || number > 10) return null;
  return <WeekActivities week={number}/>;
}
