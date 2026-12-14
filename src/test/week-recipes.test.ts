import { describe,it,expect } from 'vitest';
import { dayReady,unlockDate,weekAvailable } from '@/components/ces/week-model';
import { readDay } from '@/components/ces/daily-model';
import { initialProgress } from '@/components/ces/model';
import { filterRecipes,recipes,recipeText } from '@/components/ces/recipe-data';
describe('weekly program access',()=>{
 it('opens every program week from one to ten',()=>{for(let w=1;w<=10;w++)expect(weekAvailable([],w)).toBe(true);expect(weekAvailable([],11)).toBe(false);});
 it('predicts unlock dates only from confirmed access',()=>{const rows=[{week:1,available_at:'2026-10-05T12:00:00Z',completed_at:null}];expect(unlockDate(rows,2)?.toISOString()).toBe('2026-10-11T12:00:00.000Z');expect(unlockDate(rows,3)).toBe(null);});
 it('checks real routine sets or rest and daily habits',()=>{const record={...readDay(initialProgress,'w1-d1'),water:8,fruit:3,sleep:7,routine:'upper',completed:['1-1','1-2','1-3']};expect(dayReady(record)).toBe(true);expect(dayReady({...record,completed:['0-1','0-2','0-3']})).toBe(false);expect(dayReady({...record,completed:[],rest:true})).toBe(true);expect(dayReady({...record,water:2})).toBe(false);});
});
describe('recipe finder',()=>{
 it('gives every official recipe its own photo across all translations',()=>{expect(new Set(recipes.map(recipe=>recipe.image)).size).toBe(105);for(const recipe of recipes){expect(recipe.image).toBeTruthy();expect(recipe.image).toContain(`recipe-${recipe.id}.jpg`);}});
 it('contains only the complete official recipe catalog, including all 24 table juices',()=>{expect(recipes).toHaveLength(105);expect(recipes.filter(r=>r.category==='Jugos')).toHaveLength(24);expect(filterRecipes('salmon','','','')).toHaveLength(0);expect(filterRecipes('pollo','','','')).toHaveLength(0);expect(recipes.at(-1)?.name).toBe('Halva de damasco y dátiles');});
 it('matches accents, ingredients and combined filters',()=>{expect(filterRecipes('limon','Aguas saborizadas','Hidratación','Desayuno').length).toBeGreaterThan(0);expect(filterRecipes('quinoa','Platos principales','Equilibrio diario','Cena').length).toBeGreaterThan(0);expect(filterRecipes('quinoa','Infusiones','','')).toHaveLength(0);});
 it('preserves complete source text and page references in every language',()=>{for(const recipe of recipes){expect(recipe.page).toBeGreaterThanOrEqual(7);expect(recipe.page).toBeLessThanOrEqual(82);for(const language of ['es','en','fr','pt'] as const){const text=recipeText(recipe,language);expect(text.name.length).toBeGreaterThan(3);expect(text.ingredients.length).toBeGreaterThan(0);expect(text.steps.length).toBeGreaterThan(0);}}const first=recipes[0];if(!first)throw new Error('Missing official recipes');expect(first.ingredients).toContain('1 litro de agua fría');expect(recipeText(first,'en').ingredients).toContain('1 liter cold water');});
 it('searches the language-specific text and retains canonical category filters',()=>{expect(filterRecipes('concombre','Aguas saborizadas','','','fr').map(r=>r.id)).toEqual([1]);expect(filterRecipes('pepino','Aguas saborizadas','','','pt').map(r=>r.id)).toEqual([1]);});
});