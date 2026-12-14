import { createFileRoute } from '@tanstack/react-router';
import { Storefront } from '@/components/ces/storefront';
import { metadata } from '@/components/ces/model';
export const Route=createFileRoute('/_authenticated/cliente/tienda')({head:()=>metadata('Tienda y Academia','Libros, cursos, talleres y programas de CES / Break Free.'),component:Storefront});
