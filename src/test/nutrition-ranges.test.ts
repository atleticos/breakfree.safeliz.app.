import { describe,it,expect } from 'vitest';
import { nutritionRanges } from '@/components/ces/nutrition-ranges';
import { mealPlans,calorieLevels } from '@/components/ces/meal-plan-data';
import { planEntries } from '@/components/ces/plan-entries';
describe('conservative adult nutrition estimates',()=>{
 it('rejects missing, out-of-range and underage data',()=>{expect(nutritionRanges({})).toBe(null);expect(nutritionRanges({weight:70,height:170,age:16,sex:'femenino',activity:'1.2'})).toBe(null);expect(nutritionRanges({weight:70,height:170,age:30,sex:'other',activity:'1.2'})).toBe(null);});
 it('bases deficit on expenditure and caps at 20%, not below basal energy',()=>{const r=nutritionRanges({weight:70,height:170,age:30,sex:'femenino',activity:'1.55'});if(!r)throw Error('Missing estimate');expect(r.bmr).toBe(1452);expect(r.ranges['Déficit'].min).toBeGreaterThanOrEqual(r.bmr);expect(r.ranges['Déficit'].min).toBeGreaterThanOrEqual(r.maintenance*.8);expect(r.ranges['Superávit'].max).toBeLessThanOrEqual(r.maintenance*1.1);});
 it('does not offer calorie deficit for underweight adults',()=>{const r=nutritionRanges({weight:45,height:175,age:30,sex:'femenino',activity:'1.2'});expect(r?.ranges['Déficit'].min).toBeGreaterThan(r?.ranges['Déficit'].max??0);});
 it('removes all three restrictive calorie tiers',()=>{expect(calorieLevels[0]).toBe(1200);expect(mealPlans.some(p=>p.target<1200)).toBe(false);});
 it('converts a plan to four idempotent diary entries with measured estimated macros',()=>{const plan=mealPlans[0];if(!plan)throw Error('Missing plan');const a=planEntries(plan,'es');expect(a).toHaveLength(4);expect(a.map(e=>e.id)).toEqual(planEntries(plan,'en').map(e=>e.id));expect(a.reduce((sum,e)=>sum+e.kcal,0)).toBe(plan.kcal);for(const e of a){expect(e.grams).toBeGreaterThan(0);expect(e.protein).toBeGreaterThan(0);}});
});
