import type { Recipe, RecipeLanguage } from './recipe-data';
const benefits = {
 water: ['Una forma fresca de acompañar tu hidratación diaria con el sabor de sus ingredientes.','A refreshing way to support your daily hydration with naturally flavoured ingredients.'],
 tea: ['Una bebida aromática para hacer una pausa e incorporar líquidos a tu día. No sustituye ningún tratamiento.','An aromatic drink for a relaxing break and fluid intake. It is not a substitute for medical treatment.'],
 juice: ['Sus frutas y verduras aportan variedad a tu alimentación. Acompáñalo de fruta entera para conservar más fibra.','Its fruit and vegetables add variety to your diet. Include whole fruit as well to retain more fibre.'],
 legumes: ['Las legumbres aportan proteína vegetal y fibra, y ayudan a que la comida resulte más saciante.','Legumes provide plant protein and fibre and help make a satisfying meal.'],
 eggs: ['El huevo aporta proteína y combina con el resto de ingredientes para una comida variada.','Eggs provide protein and combine with the other ingredients for a varied meal.'],
 dairy: ['Los lácteos aportan proteína y calcio como parte de una alimentación variada.','Dairy foods provide protein and calcium as part of a varied diet.'],
 grains: ['Sus cereales aportan energía para el día; las versiones integrales también aportan fibra.','Grains provide energy for your day; wholegrain versions also provide fibre.'],
 nuts: ['Sus frutos secos o semillas aportan grasas insaturadas y energía; ajusta la porción a tus necesidades.','Nuts or seeds provide unsaturated fats and energy; adjust portions to your needs.'],
 fruit: ['Una opción con fruta que aporta variedad y sabor dulce; disfruta una porción acorde a tus necesidades.','A fruit-based option for variety and sweetness; enjoy a portion suited to your needs.'],
 vegetables: ['Una manera sabrosa de sumar verduras y variedad a tus comidas cotidianas.','A tasty way to add vegetables and variety to your everyday meals.'],
} satisfies Record<string,[string,string]>;
export function recipeBenefit(recipe:Recipe,language:RecipeLanguage):string {
 const ingredients=recipe.ingredients.join(' ').toLowerCase();
 const key=recipe.category==='Aguas saborizadas'?'water':recipe.category==='Infusiones'?'tea':['Jugos','Batidos matutinos'].includes(recipe.category)?'juice':/lenteja|garbanzo|alubia|frijol|soja|tofu/.test(ingredients)?'legumes':/huevo/.test(ingredients)?'eggs':/yogur|queso|leche de vaca/.test(ingredients)?'dairy':/avena|arroz|integral|quinoa/.test(ingredients)?'grains':/almendra|nuez|nueces|anacardo|pistacho|tahini|semilla|coco/.test(ingredients)?'nuts':recipe.category==='Postres sin azúcar'||/manzana|banana|fruta|dátil/.test(ingredients)?'fruit':'vegetables';
 return benefits[key][language==='es'?0:1];
}
