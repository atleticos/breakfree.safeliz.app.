import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, Plus, Pencil, LoaderCircle, ChevronRight, Trash2,ScanBarcode } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useAccountSettings } from './account-settings';
import oats from '@/assets/foods/oats.jpg';
import rice from '@/assets/foods/rice.jpg';
import pasta from '@/assets/foods/pasta.jpg';
import quinoa from '@/assets/foods/quinoa.jpg';
import potato from '@/assets/foods/potato.jpg';
import bread from '@/assets/foods/bread.jpg';
import lentils from '@/assets/foods/lentils.jpg';
import chickpeas from '@/assets/foods/chickpeas.jpg';
import tofu from '@/assets/foods/tofu.jpg';
import egg from '@/assets/foods/egg.jpg';
import yogurt from '@/assets/foods/yogurt.jpg';
import milk from '@/assets/foods/milk.jpg';
import cheese from '@/assets/foods/cheese.jpg';
import banana from '@/assets/foods/banana.jpg';
import apple from '@/assets/foods/apple.jpg';
import avocado from '@/assets/foods/avocado.jpg';
import broccoli from '@/assets/foods/broccoli.jpg';
import spinach from '@/assets/foods/spinach.jpg';
import hummus from '@/assets/foods/hummus.jpg';

import { catalogCountries, catalogFood, catalogSearchUrl, type CatalogFood, type CatalogProduct } from './food-catalog';
import { FoodProductDetail } from './food-product-detail';
import { useCES } from './provider';
import { foodPhotoUrl,matchingFoodImage } from './food-images';
import { readPersonalFoods,savePersonalFood,removePersonalFood,type PersonalFood } from './personal-foods';
import { nutritionTotals } from './nutrition-model';
type BankFood = CatalogFood;
const PAGE_SIZE=50;
const commonFoods: BankFood[] = [
 {name:'Avena cocida',grams:100,kcal:71,protein:2.5,carbs:12,fat:1.5,source:'manual',image:oats},
 {name:'Arroz integral cocido',grams:100,kcal:123,protein:2.7,carbs:26,fat:1,source:'manual',image:rice},
 {name:'Pasta cocida',grams:100,kcal:157,protein:5.8,carbs:31,fat:0.9,source:'manual',image:pasta},
 {name:'Quinoa cocida',grams:100,kcal:120,protein:4.4,carbs:21.3,fat:1.9,source:'manual',image:quinoa},
 {name:'Patata cocida',grams:100,kcal:87,protein:1.9,carbs:20.1,fat:0.1,source:'manual',image:potato},
 {name:'Pan integral',grams:100,kcal:247,protein:13,carbs:41,fat:3.4,source:'manual',image:bread},
 {name:'Lentejas cocidas',grams:100,kcal:116,protein:9,carbs:20.1,fat:0.4,source:'manual',image:lentils},
 {name:'Garbanzos cocidos',grams:100,kcal:164,protein:8.9,carbs:27.4,fat:2.6,source:'manual',image:chickpeas},
 {name:'Tofu firme',grams:100,kcal:144,protein:17.3,carbs:2.8,fat:8.7,source:'manual',image:tofu},
 {name:'Huevo entero',grams:100,kcal:143,protein:12.6,carbs:0.7,fat:9.5,source:'manual',image:egg},
 {name:'Pechuga de pollo cocida',grams:100,kcal:165,protein:31,carbs:0,fat:3.6,source:'manual'},
 {name:'Salmón cocido',grams:100,kcal:206,protein:22,carbs:0,fat:12,source:'manual'},
 {name:'Atún al natural',grams:100,kcal:116,protein:25.5,carbs:0,fat:0.8,source:'manual'},
 {name:'Yogur natural',grams:100,kcal:61,protein:3.5,carbs:4.7,fat:3.3,source:'manual',image:yogurt},
 {name:'Leche semidesnatada',grams:100,kcal:46,protein:3.4,carbs:4.8,fat:1.6,source:'manual',image:milk},
 {name:'Queso fresco',grams:100,kcal:174,protein:12.4,carbs:3,fat:12.9,source:'manual',image:cheese},
 {name:'Plátano',grams:100,kcal:89,protein:1.1,carbs:22.8,fat:0.3,source:'manual',image:banana},
 {name:'Manzana',grams:100,kcal:52,protein:0.3,carbs:13.8,fat:0.2,source:'manual',image:apple},
 {name:'Aguacate',grams:100,kcal:160,protein:2,carbs:8.5,fat:14.7,source:'manual',image:avocado},
 {name:'Brócoli cocido',grams:100,kcal:35,protein:2.4,carbs:7.2,fat:0.4,source:'manual',image:broccoli},
 {name:'Ensalada mixta',grams:100,kcal:33,protein:1.5,carbs:5.5,fat:0.7,source:'manual',image:spinach},
 {name:'Tortilla de patata',grams:100,kcal:154,protein:5.3,carbs:14.8,fat:8.2,source:'manual'},
 {name:'Hummus',grams:100,kcal:166,protein:7.9,carbs:14.3,fat:9.6,source:'manual',image:hummus},
];

export function FoodBank({open,onOpenChange,onChoose,onManual,onLog,onScan}:{open:boolean;onOpenChange:(open:boolean)=>void;onChoose:(food:BankFood)=>void;onManual:()=>void;onLog?:(food:BankFood)=>void;onScan?:()=>void}){
 const {t,country,settings}=useAccountSettings();const {user}=useCES();const [section,setSection]=useState<'all'|'meals'|'mine'>('all');const [personal,setPersonal]=useState<PersonalFood[]>([]);const [composing,setComposing]=useState(false);const [mealName,setMealName]=useState('');const [components,setComponents]=useState<BankFood[]>([]);const [storageError,setStorageError]=useState('');
 useEffect(()=>{setPersonal(open&&user?readPersonalFoods(user.id):[]);if(!open){setComposing(false);setComponents([]);setMealName('');}},[open,user?.id]);
 function saveMeal(){if(!user||!mealName.trim()||!components.length)return;try{const total=nutritionTotals(components.map((f,i)=>({...f,id:String(i),meal:''})));savePersonalFood(user.id,{name:mealName.trim(),grams:components.reduce((n,f)=>n+f.grams,0),...total,source:'manual',ingredients:components.map(f=>`${f.name} · ${f.grams} g`)},'meal',components);setPersonal(readPersonalFoods(user.id));setComposing(false);setSection('meals');setQuery('');setComponents([]);}catch{setStorageError(t('No se pudo guardar en este dispositivo.'));}}
 const [query,setQuery]=useState(''); const [products,setProducts]=useState<BankFood[]>([]);
 const [searching,setSearching]=useState(false); const [searched,setSearched]=useState(false);
 const [page,setPage]=useState(0); const [hasMore,setHasMore]=useState(false); const [resultCount,setResultCount]=useState<number|null>(null);
 const [store,setStore]=useState(''); const [international,setInternational]=useState(false);
 const [selected,setSelected]=useState<BankFood|null>(null); const [error,setError]=useState('');
 const request=useRef(0); const abort=useRef<AbortController|null>(null);
 const market=country?catalogCountries[country]:undefined;
 const local=useMemo(()=>{const normalized=query.trim().toLocaleLowerCase();return [...commonFoods,...(composing?personal:[])].filter(food=>!normalized||food.name.toLocaleLowerCase().includes(normalized));},[query,composing,personal]);
 function reset(){request.current++;abort.current?.abort();setSearching(false);setProducts([]);setSearched(false);setPage(0);setHasMore(false);setResultCount(null);setError('');}
 useEffect(()=>{if(!open){reset();setQuery('');setSelected(null);setStore('');setInternational(false);}return()=>abort.current?.abort();},[open]);
 async function searchProducts(nextPage=1,global=international){
  if(!query.trim()||searching)return;
  const id=++request.current;const controller=new AbortController();abort.current=controller;
  setSearching(true);setError('');
  if(nextPage===1&&!global){setProducts([]);setResultCount(null);}
  const timer=setTimeout(()=>controller.abort(),20000);
  try{
    const params=new URL(catalogSearchUrl(query,nextPage,global?undefined:country??undefined,store,settings.language)).searchParams;
    const response=await fetch(`/api/food-search?${params}`,{signal:controller.signal});
   if(!response.ok)throw new Error();
   const data=await response.json() as {count?:number;products?:CatalogProduct[]};
   if(id!==request.current)return;
   const matches=(data.products??[]).map(catalogFood).filter((food):food is BankFood=>food!==null);
   setProducts(current=>nextPage===1&&!global?matches:[...current,...matches.filter(match=>!current.some(food=>food.barcode&&food.barcode===match.barcode))]);
   setPage(nextPage);setResultCount(typeof data.count==='number'?data.count:null);
   setHasMore((data.products?.length??0)===PAGE_SIZE&&nextPage*PAGE_SIZE<(data.count??Infinity));setSearched(true);setInternational(global);
  }catch{if(id===request.current){setError(t('No se pudo consultar el catálogo. Inténtalo de nuevo.'));}}
  finally{clearTimeout(timer);if(id===request.current)setSearching(false);}
 }
 function row(food:BankFood,key:string){return <Button className="food-bank-row" variant="outline" key={key} onClick={()=>setSelected(food)}>
  {'components' in food&&Array.isArray(food.components)&&food.components.length?<span className="food-meal-photos">{food.components.slice(0,4).map((f,i)=><FoodPhoto key={i} food={f}/>)}</span>:<FoodPhoto food={food}/>}<span className="food-bank-row-copy"><strong>{food.name}</strong>{food.brand&&<em>{food.brand}</em>}<small>{Math.round(food.kcal*100/food.grams)} kcal / 100 g{food.quantity?` · ${food.quantity}`:''}</small></span><ChevronRight/>
 </Button>;}
 return <><Dialog open={open&&!selected} onOpenChange={onOpenChange}><DialogContent className="food-bank-dialog">
  <DialogTitle>{t('Banco de alimentos')}</DialogTitle><DialogDescription>{t('Busca alimento, producto o marca')}</DialogDescription>
  <form className="food-bank-search" onSubmit={event=>{event.preventDefault();setInternational(false);void searchProducts(1,false);}}><label><Search/><input aria-label={t('Busca alimento, producto o marca')} autoFocus value={query} onChange={event=>{reset();setInternational(false);setQuery(event.target.value);}} placeholder={t('Busca alimento, producto o marca')}/></label><Button type="submit" disabled={!query.trim()||searching}>{searching?<LoaderCircle className="food-bank-spinner"/>:t('Buscar')}</Button></form>
  <div className="food-library-tabs" role="tablist">{([['all','Todos los productos'],['meals','Comidas'],['mine','Creados por mí']] as const).map(([id,label])=><Button key={id} variant="ghost" role="tab" aria-selected={section===id} onClick={()=>setSection(id)}>{t(label)}</Button>)}</div>
  {storageError&&<p role="alert">{storageError}</p>}
  {composing&&<section className="personal-meal-composer"><label>{t('Nombre de la comida')}<input value={mealName} onChange={e=>setMealName(e.target.value)}/></label>{components.map((f,i)=><div key={i}><span>{f.name} · {f.grams} g</span><Button size="icon" variant="ghost" aria-label={t('Eliminar alimento')} onClick={()=>setComponents(components.filter((_,index)=>index!==i))}><Trash2 size={16}/></Button></div>)}<p>{t('Ingredientes')}: {components.length} · {Math.round(components.reduce((n,f)=>n+f.kcal,0))} kcal</p><Button disabled={!mealName.trim()||!components.length} onClick={saveMeal}>{t('Guardar comida')}</Button><Button variant="ghost" onClick={()=>setComposing(false)}>{t('Cancelar')}</Button></section>}
  {section!=='all'&&!composing&&<Button className="food-library-create" variant="ghost" onClick={()=>{if(section==='meals'){setComposing(true);setSection('all');setComponents([]);}else{onOpenChange(false);onManual();}}}><Plus/>{t(section==='meals'?'Añadir nueva comida':'Crear alimento')}</Button>}
  {section==='all'&&market&&<div className="food-bank-market"><span>{t('Prioridad:')} {t(market.name)}</span><label>{t('Supermercado')}<select value={store} onChange={event=>{reset();setInternational(false);setStore(event.target.value);}}><option value="">{t('Todos')}</option>{market.stores.map(name=><option key={name}>{name}</option>)}</select></label></div>}
  {error&&<p role="alert" className="nutrition-error">{error}</p>}
  <div className="food-bank-results">
   {section!=='all'&&personal.filter(f=>(section==='mine'||f.kind==='meal')&&f.name.toLowerCase().includes(query.toLowerCase())).map(f=><div className="personal-food-row" key={f.personalId}>{row(f,f.personalId)}<Button size="icon" variant="ghost" aria-label={`${t('Eliminar')} · ${f.name}`} onClick={()=>{if(!user)return;try{removePersonalFood(user.id,f.personalId);setPersonal(readPersonalFoods(user.id));}catch{setStorageError(t('No se pudo guardar en este dispositivo.'));}}}><Trash2 size={16}/></Button></div>)}
   {section!=='all'&&!personal.some(f=>section==='mine'||f.kind==='meal')&&<p>{t('Todavía no hay alimentos o comidas guardados.')}</p>}
   {section==='all'&&<>
   {searched&&<div className="food-bank-product-heading"><h3>{t(international?'Productos internacionales':'Productos de supermercado')}</h3>{resultCount!==null&&<small>{resultCount.toLocaleString(settings.language)} {t('resultados')}</small>}</div>}
   {products.map((food,index)=>row(food,food.barcode??`${food.name}-${index}`))}
   {searched&&!products.length&&!searching&&<p>{t('No hay productos con información nutricional completa.')}</p>}
   {hasMore&&<Button className="food-bank-more" variant="outline" disabled={searching} onClick={()=>void searchProducts(page+1)}>{t('Ver más productos')}</Button>}
   {searched&&!hasMore&&!international&&market&&<Button className="food-bank-more" variant="outline" disabled={searching} onClick={()=>void searchProducts(1,true)}>{t('Buscar también en otros países')}</Button>}
   {!!local.length&&!store&&<><h3>{t(query.trim()?'Alimentos básicos relacionados':'Alimentos básicos')}</h3>{local.map(food=>row(food,food.name))}</>}
   </>}
  </div><div className="food-bank-bottom-actions">{onScan&&<Button variant="ghost" onClick={onScan}><ScanBarcode/>{t('Escanear producto')}</Button>}<Button variant="ghost" onClick={()=>{onOpenChange(false);onManual();}}><Pencil/>{t('Cargar manualmente')}</Button></div>
 </DialogContent></Dialog>{selected&&<FoodProductDetail food={selected} onBack={()=>setSelected(null)} onClose={()=>{setSelected(null);onOpenChange(false);}} onLog={food=>{if(composing){setComponents(current=>[...current,food]);setSelected(null);return;}if(onLog)onLog(food);else onChoose(food);setSelected(null);onOpenChange(false);}}/>}</>;
}
export function FoodPhoto({food}:{food:{name:string;image?:string|undefined}}){const generic=!food.image&&!matchingFoodImage(food.name);return <img title={generic?'Foto genérica · añade tu foto del producto':undefined} className="food-bank-thumb" src={foodPhotoUrl(food)} alt={food.name} loading="lazy" width={64} height={64} onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src=foodPhotoUrl({name:food.name});}}/>;}
