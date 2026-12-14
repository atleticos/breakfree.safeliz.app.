import { Link } from '@tanstack/react-router';
import { Dumbbell, Heart, Leaf, LifeBuoy, Users } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';

import { useCES } from './provider';
import { useAccountSettings } from './account-settings';

export const secondarySections=[['nutricion','Nutrición',Leaf],['entrenamiento','Entrenamiento',Dumbbell],['habitos','Mis hábitos',Heart],['comunidad','Comunidad',Users],['soporte','Soporte técnico',LifeBuoy]] as const;
export function MobileMenu({open,onOpenChange}:{open:boolean;onOpenChange:(open:boolean)=>void}) {
  const {name}=useCES();const {t}=useAccountSettings();
 return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="mobile-menu-sheet">
  <DialogTitle>{t('Mi espacio')}</DialogTitle><DialogDescription>{name}  {t("· Break Free")}</DialogDescription>
   <nav className="mobile-menu-grid mobile-menu-list" aria-label={t("Todas las secciones")}>
   {secondarySections.map(([slug,label,Icon])=>{return <Link key={slug} to={`/cliente/${slug}`} onClick={()=>onOpenChange(false)}><Icon size={25}/><span>{t(label)}</span></Link>})}
  </nav>
 </DialogContent></Dialog>;
}
