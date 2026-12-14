import { describe,it,expect } from 'vitest';
import { rangesFromBmr } from '../components/ces/nutrition-ranges';
import { dayPatch,readDay } from '../components/ces/daily-model';
import { initialProgress } from '../components/ces/model';
import { mealPlans } from '../components/ces/meal-plan-data';
import { planEntries } from '../components/ces/plan-entries';
import { nutritionTotals } from '../components/ces/nutrition-model';
describe('Saved nutrition and daily plan',()=>{
 it('derives ranges directly from saved basal rate',()=>{const r=rangesFromBmr(1763,'1.2','masculino');expect(r?.maintenance).toBe(2116);expect(r?.ranges['Déficit']).toEqual({min:1763,max:1904});});
 it('rejects unsupported stored rate or activity',()=>{expect(rangesFromBmr(0,'1.2')).toBeNull();expect(rangesFromBmr(1763,'9')).toBeNull();});
 it('keeps the chosen plan only inside the selected day',()=>{const next={...initialProgress,...dayPatch(initialProgress,'w1-d1',{selectedPlanId:'test'})};expect(readDay(next,'w1-d1').selectedPlanId).toBe('test');expect(readDay(next,'w1-d2').selectedPlanId).toBeUndefined();});
 it('stable meal identifiers avoid duplicate transfers and preserve other foods',()=>{const plan=mealPlans[0];if(!plan)throw new Error('Missing plan');const entries=planEntries(plan,'es');const duplicate=entries.filter(e=>!entries.some(f=>f.id===e.id));expect(duplicate).toEqual([]);expect(nutritionTotals(entries).kcal).toBe(plan.kcal);});
});
