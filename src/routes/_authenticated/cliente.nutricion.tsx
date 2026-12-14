import { createFileRoute } from '@tanstack/react-router';
import { Nutrition } from '@/components/ces/nutrition';
import { metadata } from '@/components/ces/model';
export const Route=createFileRoute('/_authenticated/cliente/nutricion')({head:()=>metadata('Nutrición','Nutrición: tu espacio de bienestar en CES / Break Free.'),component:Nutrition});
