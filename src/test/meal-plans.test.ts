import { describe,it,expect } from 'vitest';
import { mealPlans,calorieLevels,planFoods } from '@/components/ces/meal-plan-data';
import { recipes } from '@/components/ces/recipe-data';
import { recipeBenefit } from '@/components/ces/recipe-benefits';
import { mealPlanCover,mealPlanCoverAlt } from '@/components/ces/meal-plan-covers';
describe('illustrative lacto-ovo meal plans',()=>{
 it('contains exactly 1,000 distinct menus and all 14 calorie levels',()=>{
  expect(mealPlans).toHaveLength(1000);expect(new Set(mealPlans.map(p=>p.id)).size).toBe(1000);
  expect([...new Set(mealPlans.map(p=>p.target))]).toEqual(calorieLevels);
  expect(calorieLevels).toEqual(Array.from({length:14},(_,i)=>1200+i*100));
  expect(new Set(mealPlans.map(p=>`${p.target}:${p.meals.map(m=>m.name[0]).join('|')}`)).size).toBe(1000);
 });
 it('gives every menu four meals, measured ingredients, preparation and near-target estimates',()=>{
  for(const p of mealPlans){expect(p.meals.map(m=>m.moment)).toEqual(['Desayuno','Almuerzo','Merienda','Cena']);expect(Math.abs(p.kcal-p.target)).toBeLessThanOrEqual(15);
   for(const m of p.meals){expect(m.ingredients.length).toBeGreaterThan(1);expect(m.method[0]).toBeTruthy();expect(m.method[1]).toBeTruthy();for(const i of m.ingredients){expect(i.grams).toBeGreaterThan(0);expect(planFoods[i.food][2]).toBeGreaterThan(0);}}
  }
 });
 it('keeps all plans free from meat or fish and separate from official recipes',()=>{expect(Object.keys(planFoods).join(' ')).not.toMatch(/chicken|fish|beef|pork|tuna/);expect(recipes).toHaveLength(105);});
 it('shows varied covers that name the real main meal',()=>{const visible=mealPlans.slice(0,12);expect(new Set(visible.map(mealPlanCover)).size).toBe(visible.length);for(const plan of visible){expect(mealPlanCoverAlt(plan,0)).toBe(plan.meals.find(m=>m.moment==='Cena')?.name[0]);}});
});
describe('recipe benefit copy',()=>{it('supplies restrained ingredient-based benefits for every recipe in the two app languages',()=>{for(const r of recipes){expect(recipeBenefit(r,'es').length).toBeGreaterThan(30);expect(recipeBenefit(r,'en').length).toBeGreaterThan(30);expect(recipeBenefit(r,'es')).not.toMatch(/cura|desintoxica|adelgaza/);}});});
