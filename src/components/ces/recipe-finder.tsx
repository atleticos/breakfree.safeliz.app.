import { useAccountSettings } from './account-settings';
import { useState } from 'react';
import { Search,BookOpen,ChefHat,ArrowRight,X,Download,Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog,DialogContent,DialogTitle,DialogDescription } from '@/components/ui/dialog';
import { filterRecipes,recipes,recipeText,type Recipe } from './recipe-data';
import { recipeBenefit } from './recipe-benefits';
import recipesEs from '@/assets/library/recipes-es.pdf.asset.json';
import recipesEn from '@/assets/library/recipes-en.pdf.asset.json';
const books={es:recipesEs.url,en:recipesEn.url};
export function RecipeFinder({onChoose,fixedMeal}:{onChoose?:(name:string,ingredients:string[])=>void;fixedMeal?:string}={}){
 const {settings,t}=useAccountSettings();
 const [query,setQuery]=useState('');const [category,setCategory]=useState('');const [goal,setGoal]=useState('');const [meal,setMeal]=useState('');const [selected,setSelected]=useState<Recipe|null>(null);const [checked,setChecked]=useState<number[]>([]);const [filtersOpen,setFiltersOpen]=useState(false);const activeFilters=(category?1:0)+(goal?1:0)+(!fixedMeal&&meal?1:0);
 const results=filterRecipes(query,category,goal,fixedMeal??meal,settings.language);const filtered=!!(query||category||goal||meal||fixedMeal);
 const text=selected?recipeText(selected,settings.language):null;
 function clear(){setQuery('');setCategory('');setGoal('');setMeal('');}
 return <section className="recipe-finder" aria-label={t('Buscador de recetas')}>
  <div className="recipe-search-heading"><div><h2>{t('¿Qué quieres preparar?')}</h2></div><ChefHat size={28}/></div>
  <div className="recipe-search-input"><Search size={20}/><input aria-label={t('Buscar recetas o alimentos')} placeholder={t('Receta o alimento: garbanzos, avena, quinoa…')} value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<Button variant="ghost" size="icon" aria-label={t('Borrar búsqueda')} onClick={()=>setQuery('')}><X size={16}/></Button>}<Button variant="ghost" size="icon" className="recipe-filter-trigger" aria-label={t('Filtros de recetas')} title={t('Filtros de recetas')} onClick={()=>setFiltersOpen(true)}>{activeFilters>0&&<span className="recipe-filter-count">{activeFilters}</span>}<Menu size={20}/></Button></div>
   <Dialog open={filtersOpen} onOpenChange={setFiltersOpen}><DialogContent className="recipe-filter-dialog" aria-describedby={undefined}><DialogTitle>{t('Filtros de recetas')}</DialogTitle>
    <div className="recipe-filters">
     <label>{t('Categoría')}<select aria-label={t('Categoría de receta')} value={category} onChange={e=>setCategory(e.target.value)}><option value="">{t('Todas las categorías')}</option>{Array.from(new Set(recipes.map(r=>r.category))).map(v=><option key={v} value={v}>{t(v)}</option>)}</select></label>
     <label>{t('Objetivo de entrenamiento')}<select aria-label={t('Objetivo de entrenamiento')} value={goal} onChange={e=>setGoal(e.target.value)}><option value="">{t('Todos los objetivos')}</option>{Array.from(new Set(recipes.flatMap(r=>r.goals))).map(v=><option key={v} value={v}>{t(v)}</option>)}</select></label>
     {!fixedMeal&&<label>{t('Momento del día')}<select aria-label={t('Momento del día')} value={meal} onChange={e=>setMeal(e.target.value)}><option value="">{t('Todas las comidas')}</option>{['Desayuno','Almuerzo','Merienda','Cena'].map(v=><option key={v} value={v}>{t(v)}</option>)}</select></label>}
    </div>
    <div className="recipe-filter-actions"><Button variant="ghost" onClick={()=>{setCategory('');setGoal('');setMeal('');}}><X size={14}/>{t('Limpiar filtros')}</Button><Button onClick={()=>setFiltersOpen(false)}>{t('Ver resultados')}</Button></div>
   </DialogContent></Dialog>
  <div className="recipe-results-heading"><span role="status">{results.length} {results.length===1?t('receta'):t('recetas')}</span>{filtered&&<Button variant="ghost" onClick={clear}><X size={14}/>{t('Limpiar filtros')}</Button>}<Button variant="outline" size="icon" asChild><a href={books[settings.language==='es'?'es':'en']} download aria-label={t('Descargar recetario original')} title={t('Descargar recetario original')}><Download size={16}/></a></Button></div>
  {results.length===0?<div className="recipe-empty"><Search size={30}/><h3>{t('No hay recetas con estos filtros')}</h3>{!fixedMeal&&<Button variant="outline" onClick={clear}>{t('Ver todas las recetas')}</Button>}</div>:<div className="recipe-results">{results.map(recipe=>{const localized=recipeText(recipe,settings.language);return <article key={recipe.id} className="recipe-result"><img src={recipe.image} alt={localized.name} width={512} height={512} loading="lazy"/><div><span className="eyebrow">{t(recipe.category)}</span><h3>{localized.name}</h3><p className="recipe-benefit">{recipeBenefit(recipe,settings.language)}</p><p><BookOpen size={14}/> MAGABOOK · {t('página')} {recipe.page}</p><span className="recipe-meal-label">{recipe.meals.map(m=>t(m)).join(' · ')}</span><Button variant="outline" onClick={()=>{setSelected(recipe);setChecked([]);}}>{t('Preparar')}<ArrowRight size={15}/></Button></div></article>})}</div>}
  <p className="recipe-disclaimer">{t('Recetas del MAGABOOK El recetario esencial. Imágenes ilustrativas de cada receta según sus ingredientes. Las cantidades corresponden a la receta original; el libro no indica calorías ni macros por porción.')}</p>
  <Dialog open={!!selected} onOpenChange={open=>{if(!open)setSelected(null);}}><DialogContent className="recipe-dialog">{selected&&text&&<>
   <DialogTitle>{text.name}</DialogTitle><p className="recipe-benefit">{recipeBenefit(selected,settings.language)}</p><DialogDescription>MAGABOOK · {t('página')} {selected.page} · {t(selected.category)}</DialogDescription>
   <img loading="lazy" decoding="async" className="recipe-detail-photo" src={selected.image} alt={text.name} width={512} height={512}/>
   {onChoose&&<Button onClick={()=>{onChoose(text.name,text.ingredients);setSelected(null);}}>{t('Editar y cargar en mis alimentos')}</Button>}<h3>{t('Ingredientes')}</h3><ul className="recipe-ingredients">{text.ingredients.map((item,index)=><li key={`${selected.id}-${index}`}><label><input type="checkbox" checked={checked.includes(index)} onChange={e=>setChecked(prev=>e.target.checked?[...prev,index]:prev.filter(i=>i!==index))}/><span>{item}</span></label></li>)}</ul>
   <h3>{t('Preparación')}</h3><ol className="recipe-steps">{text.steps.map((step,index)=><li key={index}>{step}</li>)}</ol>
   <Button variant="outline" asChild><a href={`${books[settings.language==='es'?'es':'en']}#page=${selected.page}`} target="_blank" rel="noreferrer"><BookOpen size={16}/>{t('Ver receta en el libro')}</a></Button>
  </>}</DialogContent></Dialog>
 </section>;
}
