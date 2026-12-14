import type { FoodEntry } from './model';
import { planFoods,type MealPlan } from './meal-plan-data';
// Generic rounded protein/carbohydrate/fat g per 100 g; not MAGABOOK nutrition data.
const macroFoods:Record<keyof typeof planFoods,[number,number,number]>={oats:[17,66,7],milk:[3.4,5,1.5],yogurt:[3.5,4.7,3.3],greek:[9,4,5],banana:[1.1,23,.3],apple:[.3,14,.2],berries:[.7,10,.3],orange:[.9,12,.1],pear:[.4,15,.1],kiwi:[1.1,15,.5],bread:[13,41,4.2],egg:[13,1.1,11],cheese:[12,3,13],nuts:[15,14,65],almonds:[21,22,50],lentils:[9,20,.4],chickpeas:[9,27,2.6],beans:[8.7,23,.5],rice:[2.7,26,1],quinoa:[4.4,21,1.9],pasta:[6,30,1.7],potato:[1.9,20,.1],tofu:[17,3,9],tomato:[.9,3.9,.2],spinach:[2.9,3.6,.4],broccoli:[2.8,7,.4],carrot:[.9,10,.2],zucchini:[1.2,3.1,.3],pumpkin:[1,6.5,.1],pepper:[1,6,.3],avocado:[2,9,15],oil:[0,0,100],hummus:[8,14,10],chia:[17,42,31]};
export function planEntries(plan:MealPlan,language:'es'|'en'|'fr'|'pt'):FoodEntry[]{return plan.meals.map((m,index)=>{
 const totals=m.ingredients.reduce((a,i)=>{const [p,c,f]=macroFoods[i.food];return {protein:a.protein+p*i.grams/100,carbs:a.carbs+c*i.grams/100,fat:a.fat+f*i.grams/100,grams:a.grams+i.grams};},{protein:0,carbs:0,fat:0,grams:0});
 return {id:`plan-${plan.id}-${index}`,name:m.name[language==='es'?0:1],meal:m.moment,kcal:m.kcal,protein:Math.round(totals.protein*10)/10,carbs:Math.round(totals.carbs*10)/10,fat:Math.round(totals.fat*10)/10,grams:totals.grams,source:'manual'};
});}
