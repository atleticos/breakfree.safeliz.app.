import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useAccountSettings } from './account-settings';
import { extraNutrients, nutrientValue, type CatalogFood } from './food-catalog';
import { scaledFood } from './nutrition-model';
import { PortionInput,validFoodGrams,type FoodPortion } from './food-portions';
import { foodPhotoUrl } from './food-images';
export function FoodProductDetail({food,onBack,onClose,onLog}:{food:CatalogFood;onBack:()=>void;onClose:()=>void;onLog:(food:CatalogFood)=>void}){
 const {t,settings}=useAccountSettings();const [grams,setGrams]=useState(food.grams);const [portionMeasure,setPortionMeasure]=useState<FoodPortion|undefined>(undefined);
 const valid=validFoodGrams(grams);
 const portion=scaledFood(food,valid?grams:0);
 const format=(n:number)=>n.toLocaleString(settings.language,{maximumFractionDigits:2});
 const micros=extraNutrients.filter(([key])=>nutrientValue(food.nutriments,key)!==undefined);
 return <Dialog open onOpenChange={value=>{if(!value)onClose();}}><DialogContent className="food-product-dialog">
  <Button variant="ghost" size="icon" aria-label={t('Volver')} onClick={onBack}><ArrowLeft/></Button>
  <div className="food-product-image"><img src={foodPhotoUrl(food)} alt={food.name} loading="lazy" onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src=foodPhotoUrl({name:food.name});}}/></div>
  <DialogTitle>{food.name}</DialogTitle><DialogDescription>{food.brand||t('Alimento básico')}{food.quantity?` · ${food.quantity}`:''}</DialogDescription>
  <PortionInput name={food.name} grams={grams} onChange={setGrams} onPortionChange={setPortionMeasure}/>
  <h3>{t('Información nutricional')} · {valid?grams:0} g</h3>
  <dl className="food-product-nutrients">{[['Calorías',portion.kcal,'kcal'],['Proteínas',portion.protein,'g'],['Hidratos',portion.carbs,'g'],['Grasas',portion.fat,'g']].map(([label,value,unit])=><div key={label}><dt>{t(String(label))}</dt><dd>{format(Number(value))} {unit}</dd></div>)}</dl>
  <h3>{t('Otros nutrientes y micronutrientes')}</h3>
  {micros.length?<dl className="food-product-nutrients">{micros.map(([key,label,unit,multiplier])=><div key={key}><dt>{t(label)}</dt><dd>{format((nutrientValue(food.nutriments,key)??0)*multiplier*(valid?grams:0)/100)} {unit}</dd></div>)}</dl>:<p className="food-product-note">{t('Micronutrientes no disponibles en la ficha del producto.')}</p>}
  {food.ingredientsText&&<section><h3>{t('Ingredientes')}</h3><p>{food.ingredientsText}</p></section>}
  {!!food.allergens?.length&&<section><h3>{t('Alérgenos declarados')}</h3><p>{food.allergens.map(value=>value.replace(/^\w+:/,'').replaceAll('-',' ')).join(', ')}</p></section>}
  {food.stores&&<section><h3>{t('Supermercados en el catálogo')}</h3><p>{food.stores}</p></section>}
  {food.barcode&&<p className="food-product-note">{t('Código de barras')}: {food.barcode}</p>}
  <p className="food-product-note">{t('Datos de Open Food Facts; revisa la etiqueta y ajusta tu porción.')}</p>
  <Button className="food-product-load" disabled={!valid} onClick={()=>onLog({...food,...portion,portion:portionMeasure})}>{t('Cargar a mi diario de comidas')}</Button>
 </DialogContent></Dialog>;
}
