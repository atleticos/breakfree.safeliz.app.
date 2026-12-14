import zucchiniOmelette from '@/assets/meal-plans/cover-zucchini-omelette.jpg';
import zucchiniOmeletteAlt from '@/assets/meal-plans/cover-zucchini-omelette-2.jpg';
import chickpeaCheese from '@/assets/meal-plans/cover-chickpea-cheese.jpg';
import chickpeaCheeseAlt from '@/assets/meal-plans/cover-chickpea-cheese-2.jpg';
import tofuBroccoli from '@/assets/meal-plans/cover-tofu-broccoli.jpg';
import tofuBroccoliAlt from '@/assets/meal-plans/cover-tofu-broccoli-2.jpg';
import lentilSoup from '@/assets/meal-plans/cover-lentil-soup.jpg';
import lentilSoupAlt from '@/assets/meal-plans/cover-lentil-soup-2.jpg';
import beanEggSalad from '@/assets/meal-plans/cover-bean-egg-salad.jpg';
import beanEggSaladAlt from '@/assets/meal-plans/cover-bean-egg-salad-2.jpg';
import riceTofu from '@/assets/meal-plans/cover-rice-tofu.jpg';
import riceTofuAlt from '@/assets/meal-plans/cover-rice-tofu-2.jpg';
import pastaSpinach from '@/assets/meal-plans/cover-pasta-spinach.jpg';
import pastaSpinachAlt from '@/assets/meal-plans/cover-pasta-spinach-2.jpg';
import potatoBroccoli from '@/assets/meal-plans/cover-potato-broccoli.jpg';
import potatoBroccoliAlt from '@/assets/meal-plans/cover-potato-broccoli-2.jpg';
import quinoaLentil from '@/assets/meal-plans/cover-quinoa-lentil.jpg';
import quinoaLentilAlt from '@/assets/meal-plans/cover-quinoa-lentil-2.jpg';
import hummusEggToast from '@/assets/meal-plans/cover-hummus-egg-toast.jpg';
import hummusEggToastAlt from '@/assets/meal-plans/cover-hummus-egg-toast-2.jpg';
import type { MealPlan } from './meal-plan-data';

const coversByDinner: Record<string, readonly [string, string]> = {
  'Tortilla con calabacín y patata': [zucchiniOmelette, zucchiniOmeletteAlt],
  'Ensalada de garbanzos y queso': [chickpeaCheese, chickpeaCheeseAlt],
  'Tofu con brócoli y quinoa': [tofuBroccoli, tofuBroccoliAlt],
  'Sopa espesa de lentejas y verduras': [lentilSoup, lentilSoupAlt],
  'Ensalada de alubias y huevo': [beanEggSalad, beanEggSaladAlt],
  'Arroz con tofu y pimiento': [riceTofu, riceTofuAlt],
  'Pasta con espinaca y queso': [pastaSpinach, pastaSpinachAlt],
  'Patata con brócoli y yogur': [potatoBroccoli, potatoBroccoliAlt],
  'Quinoa con lentejas y calabaza': [quinoaLentil, quinoaLentilAlt],
  'Tostadas con hummus y huevo': [hummusEggToast, hummusEggToastAlt],
};

export function mealPlanCover(plan: MealPlan) {
  const dinner = plan.meals.find((meal) => meal.moment === 'Cena');
  const options = dinner ? coversByDinner[dinner.name[0]] : undefined;
  return options?.[(plan.number + plan.target / 100) % options.length] ?? zucchiniOmelette;
}

export function mealPlanCoverAlt(plan: MealPlan, language: number) {
  const dinner = plan.meals.find((meal) => meal.moment === 'Cena');
  return dinner?.name[language] ?? plan.meals[1]?.name[language] ?? '';
}