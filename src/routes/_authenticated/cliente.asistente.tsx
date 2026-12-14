import { createFileRoute } from '@tanstack/react-router';
import { ProgramAssistant } from '@/components/ces/program-assistant';
import { metadata } from '@/components/ces/model';
export const Route = createFileRoute('/_authenticated/cliente/asistente')({ head: () => metadata('Pregunta al programa', 'Resuelve tus dudas sobre las 10 semanas de Break Free con las lecturas publicadas.'), component: ProgramAssistant });
