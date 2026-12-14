import { createFileRoute } from '@tanstack/react-router';
import { PublicSupportPage } from '@/components/ces/public-support';
import { publicSupportOptions } from '@/components/ces/public-support-data';

export const Route = createFileRoute('/soporte')({
  head: () => ({ meta: [
    { title: 'Soporte técnico · BreakFree Safeliz' },
    { name: 'description', content: 'Contacta con soporte de BreakFree Safeliz por WhatsApp y consulta cómo recuperar el acceso o eliminar tu cuenta.' },
    { property: 'og:title', content: 'Soporte técnico · BreakFree Safeliz' },
    { property: 'og:description', content: 'Ayuda con tu cuenta y contacto oficial de BreakFree Safeliz, sin iniciar sesión.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicSupportOptions()),
  component: PublicSupportPage,
});