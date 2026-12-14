import { lazy, Suspense, useRef, useState } from 'react';
import { Bot, Camera, MapPin, Plus, ScanBarcode, Users, X } from 'lucide-react';
import { useNavigate, useRouterState } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useAccountSettings } from './account-settings';
import { queueMealPhoto } from './quick-action-bridge';
const ProgramAssistant = lazy(() => import('./program-assistant').then(module => ({ default: module.ProgramAssistant })));

export function ProgramAssistantFloat() {
  const [open, setOpen] = useState(false); const [menu,setMenu]=useState(false);
  const mealInput = useRef<HTMLInputElement>(null);
  const { t } = useAccountSettings();
  const navigate=useNavigate();const path=useRouterState({select:s=>s.location.pathname});
  function mealPhoto(){mealInput.current?.click();}
  function communityPost(){setMenu(false);if(path.endsWith('/comunidad')){window.dispatchEvent(new CustomEvent('breakfree:community-post'));return;}void navigate({to:'/cliente/comunidad',search:{action:'post'}});}
  function cardio(){setMenu(false);if(path.endsWith('/entrenamiento')){window.dispatchEvent(new CustomEvent('breakfree:cardio'));return;}void navigate({to:'/cliente/entrenamiento',search:{action:'cardio'}});}
  return <>
    <input ref={mealInput} hidden type="file" accept="image/*" capture="environment" onChange={event=>{const file=event.target.files?.[0];event.target.value='';if(!file)return;queueMealPhoto(file);setMenu(false);void navigate({to:'/cliente/nutricion',search:{action:'plate'}});}}/>
    {menu&&<div className="global-action-menu" role="menu" aria-label={t('Acciones rápidas')}>
      <Button variant="outline" role="menuitem" onClick={()=>{setMenu(false);setOpen(true);}}><Bot/>{t('Consultar a la IA')}</Button>
      <Button variant="outline" role="menuitem" onClick={mealPhoto}><Camera/>{t('Hacer foto del menú')}</Button>
      <Button variant="outline" role="menuitem" onClick={()=>{setMenu(false);void navigate({to:'/cliente/nutricion',search:{action:'scan'}});}}><ScanBarcode/>{t('Escanear producto')}</Button>
      <Button variant="outline" role="menuitem" onClick={cardio}><MapPin/>{t('Trackear cardio')}</Button>
      <Button variant="outline" role="menuitem" onClick={communityPost}><Users/>{t('Hacer una publicación')}</Button>
    </div>}
    <Button className="program-assistant-fab" size="icon" aria-label={t(menu?'Cerrar acciones rápidas':'Abrir acciones rápidas')} title={t('Acciones rápidas')} aria-expanded={menu} onClick={() => setMenu(value=>!value)}>{menu?<X size={26}/>:<Plus size={28}/>}</Button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="program-assistant-dialog">
        <DialogTitle className="sr-only">{t('Pregunta al programa')}</DialogTitle>
        <DialogDescription className="sr-only">{t('Resuelve tus dudas con las lecturas y consejos publicados')}</DialogDescription>
        {open && <Suspense fallback={<p role="status">{t('Un momento…')}</p>}><ProgramAssistant/></Suspense>}
      </DialogContent>
    </Dialog>
  </>;
}