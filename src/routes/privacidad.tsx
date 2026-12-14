import { createFileRoute } from '@tanstack/react-router';
import { LegalPage } from '@/components/ces/legal';
import { metadata } from '@/components/ces/model';
export const Route = createFileRoute('/privacidad')({ head: () => metadata('Declaración de Privacidad', 'Cómo BreakFree Safeliz trata y protege tus datos.'), component: () => <LegalPage kind="privacy" /> });
