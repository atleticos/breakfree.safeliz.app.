import { useState } from 'react';
import { useAccountSettings } from './account-settings';

export const portionMeasures = [
 ['g','Gramos','g'],['ml','Mililitros','ml'],['tsp','Cucharadita','5 ml'],['tbsp','Cucharada','15 ml'],
 ['glass-medium','Vaso mediano','200 ml'],['glass-large','Vaso grande','300 ml'],['cup','Taza','240 ml'],
 ['slice','Rebanada',''],['unit','Unidad',''],['handful','Puñado',''],['bowl','Cuenco',''],['plate','Plato',''],
] as const;
export type FoodPortion = {measure:string;count:number;gramsPerMeasure:number};
export function portionGrams(portion:FoodPortion){return Math.round(portion.count*portion.gramsPerMeasure*10)/10;}
export function validFoodGrams(grams:number){return Number.isFinite(grams)&&grams>0&&grams<=10000;}
export function PortionInput({name,grams,onChange,initial,onPortionChange}:{name:string;grams:number;onChange:(grams:number)=>void;initial?:FoodPortion|undefined;onPortionChange?:(portion:FoodPortion)=>void}){
 const {t}=useAccountSettings();const [measure,setMeasure]=useState(initial?.measure??'g');const [count,setCount]=useState(initial?.count??grams);const [equivalent,setEquivalent]=useState(initial?.gramsPerMeasure??1);
 function emit(m:string,c:number,g:number){setMeasure(m);setCount(c);setEquivalent(g);onChange(portionGrams({measure:m,count:c,gramsPerMeasure:g}));onPortionChange?.({measure:m,count:c,gramsPerMeasure:g});}
 function changeMeasure(m:string){if(m==='g'){emit(m,grams,1);return;}const normalized=name.toLowerCase();const oil=/aceite|oil|huile|azeite/.test(normalized);const bread=/pan|bread|pain|pão/.test(normalized);const liquid=/agua|water|eau|água|leche|milk|lait|leite/.test(normalized);const volume:Record<string,number>={ml:1,tsp:5,tbsp:15,'glass-medium':200,'glass-large':300,cup:240};const weight=m==='slice'&&bread?30:volume[m]&&(liquid||oil)?Math.round(volume[m]*(oil?.92:1)):grams;emit(m,1,weight);}
 return <div className="food-portion-control"><div className="food-portion-fields"><label>{t('Medida')}<select aria-label={t('Medida')} value={measure} onChange={e=>changeMeasure(e.target.value)}>{portionMeasures.map(([id,label,volume])=><option key={id} value={id}>{t(label)}{volume?` · ${volume}`:''}</option>)}</select></label><label>{t('Cantidad')}<input aria-label={t('Cantidad')} type="number" min="0.1" max="10000" step="0.1" value={count} onChange={e=>emit(measure,Number(e.target.value),equivalent)}/></label></div>{measure!=='g'&&<><label className="food-portion-equivalent">{t('Gramos por medida')}<input aria-label={t('Gramos por medida')} type="number" min="0.1" max="10000" step="0.1" value={equivalent} onChange={e=>emit(measure,count,Number(e.target.value))}/></label><p className="food-product-note">{t('Equivalencia orientativa: cambia según el alimento. Ajusta el peso con la etiqueta o una balanza.')} <strong>{validFoodGrams(grams)?grams:0} g</strong></p></>}</div>;
}