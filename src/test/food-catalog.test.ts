import { describe, expect, it } from 'vitest';
import { catalogFood, catalogSearchUrl, nutrientValue, catalogCountries } from '../components/ces/food-catalog';
import { scaledFood } from '../components/ces/nutrition-model';
import { translate } from '../components/ces/translations';
describe('Country-first food catalog',()=>{
 it('filters all six registered markets with independent supermarket filters',()=>{
  for(const country of ['US','AU','ES','PT','FR','MX']){
   const url=new URL(catalogSearchUrl('ginger',2,country,'Carrefour','fr'));
   expect(url.searchParams.get('tag_0')).toBe(`en:${catalogCountries[country]?.tag}`);
   expect(url.searchParams.get('tagtype_1')).toBe('stores');
   expect(url.searchParams.get('tag_1')).toBe('Carrefour');
   expect(url.searchParams.get('page')).toBe('2');
  }
 });
 it('removes country restrictions for explicit international expansion',()=>{
  expect(new URL(catalogSearchUrl('oats',1)).searchParams.has('tag_0')).toBe(false);
 });
 it('preserves real brands, packaging, photos and missing micronutrients',()=>{
  const food=catalogFood({product_name:'Oats',brands:'Real brand',quantity:'500 g',stores:'Coles',image_front_url:'https://example.com/oats.jpg',nutriments:{'energy-kcal_100g':389,proteins_100g:16,carbohydrates_100g:66,fat_100g:7,iron_100g:0.004}});
  expect(food?.brand).toBe('Real brand');expect(food?.stores).toBe('Coles');
  expect(nutrientValue(food?.nutriments,'iron')).toBe(0.004);
  expect(nutrientValue(food?.nutriments,'vitamin-c')).toBeUndefined();
  if(!food)throw new Error('Missing food');expect(scaledFood(food,50).protein).toBe(8);
 });
 it('does not invent incomplete macros or convert blank nutrients into zero',()=>{
  expect(catalogFood({product_name:'Unknown',nutriments:{'energy-kcal_100g':20}})).toBeNull();
  expect(nutrientValue({'calcium_100g':''},'calcium')).toBeUndefined();
  expect(nutrientValue({'calcium_100g':0},'calcium')).toBe(0);
 });
 it('translates the diary command in every supported language',()=>{
  for(const language of ['en','fr','pt'] as const)expect(translate('Cargar a mi diario de comidas',language)).not.toBe('Cargar a mi diario de comidas');
 });
});
