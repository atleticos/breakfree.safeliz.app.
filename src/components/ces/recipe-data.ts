import catalog from './magabook-recipes.json';
import { recipePhotos } from './recipe-photos';
export type RecipeLanguage = 'es' | 'en' | 'fr' | 'pt';
type RecipeText = { name: string; ingredients: string[]; steps: string[] };
export type Recipe = { id: number; name: string; image: string; category: string; meals: string[]; goals: string[]; page: number; ingredients: string[]; steps: string[]; localized: Record<RecipeLanguage, RecipeText> };
const categories = ['Aguas saborizadas','Batidos matutinos','Alternativas a los lácteos','Jugos','Infusiones','Desayunos','Lacto-ovo vegetarianas','Platos principales','Postres sin azúcar'];
export const recipes: Recipe[] = catalog.map(item => {
 const category = categories[item.categoryIndex] ?? 'Platos principales';
 const meals = item.categoryIndex < 5 ? ['Desayuno','Merienda'] : item.categoryIndex === 5 ? ['Desayuno'] : item.categoryIndex === 8 ? ['Merienda'] : ['Almuerzo','Cena'];
 // Discovery tags are separate from the original recipe instructions; no nutritional values are invented.
 const goals = item.categoryIndex === 0 || item.categoryIndex === 4 ? ['Hidratación'] : ['Equilibrio diario'];
 const image = recipePhotos[item.id];
 if (!image) throw new Error(`Missing MAGABOOK recipe photo: ${item.id}`);
 return { id:item.id, ...item.localized.es, localized:item.localized, page:item.page, category, meals, goals, image };
});
export const recipeText = (recipe: Recipe, language: RecipeLanguage) => recipe.localized[language];
export const normalizeRecipeText = (value: string) => value.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
export function filterRecipes(query: string, category: string, goal: string, meal: string, language: RecipeLanguage = 'es') {
 const terms=normalizeRecipeText(query).split(/\s+/).filter(Boolean);
 return recipes.filter(recipe => {
  const text=recipeText(recipe,language);
  const searchable=normalizeRecipeText([recipe.name,...recipe.ingredients,text.name,...text.ingredients].join(' '));
  return terms.every(term=>searchable.includes(term)) && (!category||recipe.category===category) && (!goal||recipe.goals.includes(goal)) && (!meal||recipe.meals.includes(meal));
 });
}
