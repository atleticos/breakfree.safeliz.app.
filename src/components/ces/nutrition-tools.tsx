import { useEffect, useState } from 'react';
import { Camera, Plus, Search, ScanBarcode, ShoppingBasket, Barcode, Trash2, Apple } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useAccountSettings } from './account-settings';
import { useCES } from './provider';
import type { FoodEntry } from './model';
import { SHOPPING_EVENT } from './shopping-list';
type ProductFood = Omit<FoodEntry, 'id' | 'meal'>;
type ShopItem = { id: string; name: string; checked: boolean };
type Tool = 'menu' | 'barcode' | 'search' | 'shopping' | null;
export function NutritionTools({ onCamera, onPlate, onCode, onProduct, busy, error }: {
 onCamera: () => void; onPlate: () => void; onCode: (code: string) => Promise<void>;
 onProduct: (food: ProductFood) => void; busy: boolean; error: string;
}) {
 const { t } = useAccountSettings(); const { user } = useCES();
 const [tool,setTool]=useState<Tool>(null); const [barcode,setBarcode]=useState('');
 const [query,setQuery]=useState(''); const [results,setResults]=useState<ProductFood[]>([]);
 const [searching,setSearching]=useState(false); const [searched,setSearched]=useState(false);
 const [searchError,setSearchError]=useState(''); const [items,setItems]=useState<ShopItem[]>([]);
 const [draft,setDraft]=useState(''); const [storageError,setStorageError]=useState(false);
 const storageKey=user?`ces-shopping:${user.id}`:null;
 useEffect(()=>{setItems([]);setStorageError(false);if(!storageKey)return;
  try{const saved:unknown=JSON.parse(localStorage.getItem(storageKey)??'[]');if(Array.isArray(saved))setItems(saved.filter((i):i is ShopItem=>typeof i?.id==='string'&&typeof i?.name==='string'&&typeof i?.checked==='boolean'));}catch{setStorageError(true);}
 },[storageKey,tool]);
 useEffect(()=>{const open=()=>setTool('menu');window.addEventListener('breakfree:nutrition-tools',open);return()=>window.removeEventListener('breakfree:nutrition-tools',open);},[]);
 function store(next:ShopItem[]){setItems(next);if(storageKey)try{localStorage.setItem(storageKey,JSON.stringify(next));setStorageError(false);window.dispatchEvent(new Event(SHOPPING_EVENT));}catch{setStorageError(true);}}
 async function search(){if(!query.trim()||searching)return;setSearching(true);setSearched(false);setSearchError('');setResults([]);
  try{const params=new URLSearchParams({search_terms:query.trim(),search_simple:'1',action:'process',json:'1',page_size:'20',fields:'code,product_name,nutriments'});
   const response=await fetch(`https://world.openfoodfacts.org/cgi/search.pl?${params}`,{signal:AbortSignal.timeout(15000)});if(!response.ok)throw new Error();
   const data=await response.json();const matches:ProductFood[]=[];
   for(const product of data.products??[]){const n=product.nutriments??{};const values=[n['energy-kcal_100g'],n.proteins_100g,n.carbohydrates_100g,n.fat_100g];
    if(!product.product_name||values.some(v=>v===undefined||!Number.isFinite(Number(v))||Number(v)<0))continue;
    matches.push({name:product.product_name,grams:100,kcal:Number(values[0]),protein:Number(values[1]),carbs:Number(values[2]),fat:Number(values[3]),source:'barcode'});
   }setResults(matches);setSearched(true);
  }catch{setSearchError('No pudimos consultar el producto. Puedes registrarlo manualmente.');}finally{setSearching(false);}
 }
 const titles={menu:'Alimentos y compras',barcode:'Código del producto',search:'Buscar producto por nombre',shopping:'Lista de compras'};
 return <Dialog open={tool!==null} onOpenChange={open=>{if(!open)setTool(null);}}><DialogContent className="nutrition-tools-dialog">
 <DialogTitle>{t(titles[tool??'menu'])}</DialogTitle><DialogDescription>{t(tool==='shopping'?'Tu lista del supermercado, guardada en este dispositivo.':'Productos y alimentos para tu diario.')}</DialogDescription>
 {tool==='menu'&&<div className="nutrition-tool-options">
 <Button variant="outline" onClick={()=>{setTool(null);onCamera();}}><ScanBarcode/>{t('Escanear producto')}</Button>
 <Button variant="outline" onClick={()=>setTool('barcode')}><Barcode/>{t('Código del producto')}</Button>
 <Button variant="outline" onClick={()=>setTool('search')}><Search/>{t('Buscar producto por nombre')}</Button>
 <Button variant="outline" onClick={()=>setTool('shopping')}><ShoppingBasket/>{t('Lista de compras')}<small>{items.filter(i=>!i.checked).length}</small></Button>
 <Button variant="outline" onClick={()=>{setTool(null);onPlate();}}><Camera/>{t('Escanear plato')}</Button></div>}
 {tool==='barcode'&&<form className="nutrition-tool-form" onSubmit={e=>{e.preventDefault();void onCode(barcode);}}><label>{t('Código del producto')}<input autoFocus inputMode="numeric" value={barcode} onChange={e=>setBarcode(e.target.value.replace(/\D/g,'').slice(0,14))} placeholder={t('Introduce el código de barras')}/></label><Button disabled={busy||!barcode}>{t(busy?'Buscando…':'Buscar')}</Button>{error&&<p role="alert" className="nutrition-error">{t(error)}</p>}</form>}
 {tool==='search'&&<><form className="nutrition-tool-form" onSubmit={e=>{e.preventDefault();void search();}}><label>{t('Nombre del producto')}<input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder={t('Buscar producto por nombre')}/></label><Button disabled={searching||!query.trim()}><Search/>{t(searching?'Buscando…':'Buscar')}</Button></form>
 {searchError&&<p role="alert" className="nutrition-error">{t(searchError)}</p>}{searched&&!results.length&&<p role="status">{t('No hay productos con información nutricional completa.')}</p>}
 <div className="product-search-results">{results.map((food,index)=><Button variant="outline" key={`${food.name}-${index}`} onClick={()=>{setTool(null);onProduct(food);}}><Apple/><span><strong>{food.name}</strong><small>{food.kcal} kcal / 100 g</small></span><Plus/></Button>)}</div></>}
 {tool==='shopping'&&<><form className="nutrition-tool-form" onSubmit={e=>{e.preventDefault();if(!draft.trim())return;store([...items,{id:crypto.randomUUID(),name:draft.trim(),checked:false}]);setDraft('');}}><label>{t('Añadir a la lista')}<input autoFocus value={draft} onChange={e=>setDraft(e.target.value)} maxLength={160} placeholder={t('Producto y cantidad')}/></label><Button size="icon" disabled={!draft.trim()} aria-label={t('Añadir a la lista')}><Plus/></Button></form>
 <p className="shopping-count" role="status">{items.filter(i=>i.checked).length} / {items.length} {t('Comprados')}</p>{!items.length&&<p>{t('Tu lista está vacía.')}</p>}
 <ul className="shopping-items">{items.map(item=><li key={item.id} className={item.checked?'purchased':''}><label><input type="checkbox" checked={item.checked} onChange={()=>store(items.map(i=>i.id===item.id?{...i,checked:!i.checked}:i))}/><span>{item.name}</span></label><Button variant="ghost" size="icon" aria-label={`${t('Eliminar')} ${item.name}`} onClick={()=>store(items.filter(i=>i.id!==item.id))}><Trash2/></Button></li>)}</ul>
 {storageError&&<p role="alert">{t('No se pudo guardar la lista en este dispositivo.')}</p>}</>}
 {tool!=='menu'&&<Button variant="ghost" onClick={()=>setTool('menu')}>{t('Volver')}</Button>}
 </DialogContent></Dialog>;
}
