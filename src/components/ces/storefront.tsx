import { useSuspenseQuery } from '@tanstack/react-query';
import { BookOpen,GraduationCap,ShoppingBag,Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import academy from '@/assets/academy.jpg';
import training from '@/assets/training.webp';
import meal from '@/assets/meal.webp';
import { catalogOptions } from './commerce-data';
import { useAccountSettings } from './account-settings';
import { SectionHeading } from './shell';

const imageFor=(kind:string)=>kind==='book'?meal:kind==='course'||kind==='workshop'?academy:training;
const iconFor=(kind:string)=>kind==='book'?BookOpen:kind==='course'||kind==='workshop'?GraduationCap:Sparkles;
export function Storefront(){const {settings,t}=useAccountSettings();const {data}=useSuspenseQuery(catalogOptions());const products=data.filter(product=>product.active);return <><SectionHeading eyebrow={t('TIENDA Y ACADEMIA')} title={t('Tu próxima lectura. Tu próximo paso.')} subtitle={t('Libros, cursos, talleres y programas seleccionados por Break Free.')} action={<span className="cart-count"><ShoppingBag size={18}/>{products.length} {t('productos')}</span>}/>{products.length?<div className="store-catalog">{products.map(product=>{const Icon=iconFor(product.kind);return <article className="store-product" key={product.id}><div className="store-product-image"><img src={product.image_url??imageFor(product.kind)} alt="" loading="lazy"/><span><Icon size={14}/>{t(product.kind)}</span></div><div><h2>{product.title}</h2><p>{product.description}</p><div className="store-product-bottom"><strong>{product.price_minor!==null&&product.currency?new Intl.NumberFormat(settings.language,{style:'currency',currency:product.currency}).format(product.price_minor/100):t('Precio por confirmar')}</strong><Button disabled>{t('Pago pendiente de activación')}</Button></div></div></article>})}</div>:<section className="store-empty"><BookOpen size={36}/><h2>{t('El catálogo está en preparación')}</h2><p>{t('Tu coach publicará aquí los próximos libros, cursos y talleres disponibles.')}</p></section>}<p className="store-included">{t('Los MAGABOOKS del programa se entregan al comenzar y no se venden en este catálogo.')}</p></>}