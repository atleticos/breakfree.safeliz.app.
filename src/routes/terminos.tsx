import { createFileRoute } from '@tanstack/react-router';
import { LegalPage } from '@/components/ces/legal';
import { metadata } from '@/components/ces/model';
export const Route = createFileRoute('/terminos')({ head: () => metadata('Términos y Condiciones', 'Normas de uso de BreakFree Safeliz y de su comunidad.'), component: () => <LegalPage kind="terms" /> });
