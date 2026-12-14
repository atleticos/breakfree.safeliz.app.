// kcal per 100 g are rounded generic food-composition estimates, not MAGABOOK values.
export const planFoods = {
 oats:['Avena en copos','Rolled oats',389], milk:['Leche semidesnatada','Semi-skimmed milk',47], yogurt:['Yogur natural','Plain yogurt',61], greek:['Yogur griego natural','Plain Greek yogurt',97],
 banana:['Banana','Banana',89], apple:['Manzana','Apple',52], berries:['Frutos rojos','Berries',45], orange:['Naranja','Orange',47], pear:['Pera','Pear',57], kiwi:['Kiwi','Kiwi',61],
 bread:['Pan integral','Wholegrain bread',247], egg:['Huevo cocido','Boiled egg',155], cheese:['Queso fresco','Fresh cheese',174], nuts:['Nueces','Walnuts',654], almonds:['Almendras','Almonds',579],
 lentils:['Lentejas cocidas','Cooked lentils',116], chickpeas:['Garbanzos cocidos','Cooked chickpeas',164], beans:['Alubias cocidas','Cooked beans',127], rice:['Arroz integral cocido','Cooked brown rice',123], quinoa:['Quinoa cocida','Cooked quinoa',120], pasta:['Pasta integral cocida','Cooked wholegrain pasta',149], potato:['Patata cocida','Boiled potato',87], tofu:['Tofu firme','Firm tofu',144],
 tomato:['Tomate','Tomato',18], spinach:['Espinaca','Spinach',23], broccoli:['Brócoli','Broccoli',34], carrot:['Zanahoria','Carrot',41], zucchini:['Calabacín','Zucchini',17], pumpkin:['Calabaza','Pumpkin',26], pepper:['Pimiento','Bell pepper',31], avocado:['Aguacate','Avocado',160], oil:['Aceite de oliva','Olive oil',884], hummus:['Hummus','Hummus',166], chia:['Semillas de chía','Chia seeds',486],
} as const;
type FoodKey = keyof typeof planFoods;
type Dish = {name:[string,string]; ingredients:[FoodKey,number][]; method:[string,string]};
const dish=(es:string,en:string,ingredients:[FoodKey,number][],method:[string,string]):Dish=>({name:[es,en],ingredients,method});
const mix:[string,string]=['Mezcla los ingredientes y sirve.','Combine the ingredients and serve.'];
const bowl:[string,string]=['Usa cereales y legumbres ya cocidos. Cocina las verduras, mezcla y añade el aceite al servir.','Use cooked grains and legumes. Cook the vegetables, combine and add the oil when serving.'];
const breakfast: Dish[]=[
 dish('Avena con yogur y banana','Oats with yogurt and banana',[['oats',40],['yogurt',125],['banana',100]],mix),
 dish('Tostadas con huevo y tomate','Egg and tomato toast',[['bread',60],['egg',50],['tomato',100],['oil',4]],mix),
 dish('Yogur griego con frutos rojos','Greek yogurt with berries',[['greek',150],['berries',100],['oats',30]],mix),
 dish('Avena con leche y manzana','Milk oats with apple',[['oats',40],['milk',180],['apple',100]],['Cocina la avena en la leche y añade la manzana.','Cook the oats in milk and add the apple.']),
 dish('Pan integral con queso y naranja','Wholegrain bread with cheese and orange',[['bread',60],['cheese',50],['orange',130]],mix),
 dish('Yogur con pera y almendras','Yogurt with pear and almonds',[['yogurt',170],['pear',120],['almonds',18]],mix),
 dish('Tostadas de aguacate y huevo','Avocado and egg toast',[['bread',55],['avocado',45],['egg',50]],mix),
 dish('Avena con kiwi y chía','Oats with kiwi and chia',[['oats',35],['milk',150],['kiwi',90],['chia',8]],mix),
 dish('Yogur con banana y nueces','Yogurt with banana and walnuts',[['yogurt',170],['banana',90],['nuts',18]],mix),
 dish('Queso fresco con tostadas y frutos rojos','Fresh cheese with toast and berries',[['cheese',60],['bread',55],['berries',100]],mix),
];
const lunch: Dish[]=[
 dish('Lentejas con arroz y verduras','Lentils with rice and vegetables',[['lentils',160],['rice',120],['carrot',80],['spinach',60],['oil',8]],bowl),
 dish('Quinoa con garbanzos y pimiento','Quinoa with chickpeas and pepper',[['quinoa',150],['chickpeas',130],['pepper',100],['tomato',80],['oil',8]],bowl),
 dish('Pasta integral con tofu y tomate','Wholegrain pasta with tofu and tomato',[['pasta',170],['tofu',100],['tomato',150],['oil',8]],bowl),
 dish('Arroz con alubias y brócoli','Rice with beans and broccoli',[['rice',150],['beans',150],['broccoli',150],['oil',8]],bowl),
 dish('Patata con huevo y espinaca','Potato with egg and spinach',[['potato',220],['egg',100],['spinach',120],['oil',8]],bowl),
 dish('Garbanzos con calabaza y yogur','Chickpeas with pumpkin and yogurt',[['chickpeas',180],['pumpkin',180],['yogurt',80],['oil',8]],bowl),
];
const snacks: Dish[]=[
 dish('Yogur y manzana','Yogurt and apple',[['yogurt',125],['apple',120]],mix),dish('Leche y tostada integral','Milk and wholegrain toast',[['milk',180],['bread',35]],mix),
 dish('Pera y almendras','Pear and almonds',[['pear',140],['almonds',18]],mix),dish('Yogur y frutos rojos','Yogurt and berries',[['greek',120],['berries',100]],mix),
 dish('Hummus con zanahoria y pan','Hummus with carrot and bread',[['hummus',45],['carrot',100],['bread',25]],mix),dish('Banana y nueces','Banana and walnuts',[['banana',100],['nuts',15]],mix),
 dish('Queso fresco y kiwi','Fresh cheese and kiwi',[['cheese',65],['kiwi',100]],mix),dish('Yogur con avena','Yogurt with oats',[['yogurt',125],['oats',25]],mix),
 dish('Naranja y almendras','Orange and almonds',[['orange',150],['almonds',20]],mix),dish('Tostada de aguacate','Avocado toast',[['bread',40],['avocado',45],['tomato',60]],mix),
];
const dinner: Dish[]=[
 dish('Tortilla con calabacín y patata','Zucchini and potato omelette',[['egg',100],['potato',140],['zucchini',150],['oil',6]],['Cuece la patata, saltea el calabacín y cuaja con el huevo.','Boil the potato, sauté zucchini and cook with the egg.']),
 dish('Ensalada de garbanzos y queso','Chickpea and cheese salad',[['chickpeas',130],['cheese',55],['tomato',120],['spinach',70],['oil',6]],mix),
 dish('Tofu con brócoli y quinoa','Tofu with broccoli and quinoa',[['tofu',120],['broccoli',180],['quinoa',120],['oil',6]],bowl),
 dish('Sopa espesa de lentejas y verduras','Lentil and vegetable soup',[['lentils',170],['carrot',100],['pumpkin',150],['bread',35],['oil',6]],['Cocina las verduras en agua, incorpora las lentejas cocidas y sirve con pan y aceite.','Simmer vegetables in water, add cooked lentils and serve with bread and oil.']),
 dish('Ensalada de alubias y huevo','Bean and egg salad',[['beans',140],['egg',50],['tomato',150],['bread',35],['oil',6]],mix),
 dish('Arroz con tofu y pimiento','Rice with tofu and pepper',[['rice',140],['tofu',100],['pepper',150],['oil',6]],bowl),
 dish('Pasta con espinaca y queso','Pasta with spinach and cheese',[['pasta',140],['spinach',150],['cheese',60],['oil',6]],bowl),
 dish('Patata con brócoli y yogur','Potato with broccoli and yogurt',[['potato',200],['broccoli',180],['greek',120],['oil',6]],bowl),
 dish('Quinoa con lentejas y calabaza','Quinoa with lentils and pumpkin',[['quinoa',120],['lentils',130],['pumpkin',150],['oil',6]],bowl),
 dish('Tostadas con hummus y huevo','Hummus and egg toast',[['bread',65],['hummus',60],['egg',50],['tomato',100]],mix),
];
export const calorieLevels=Array.from({length:14},(_,i)=>1200+i*100);
export const planGoals=['Entrenamiento','Superávit','Mantenimiento','Déficit'] as const;
export type PlanMeal={moment:string;name:[string,string];ingredients:{food:FoodKey;grams:number}[];kcal:number;method:[string,string]};
export type MealPlan={id:string;number:number;target:number;kcal:number;goal:typeof planGoals[number];meals:PlanMeal[]};
function portion(dish:Dish,budget:number,moment:string):PlanMeal {
 const base=dish.ingredients.reduce((sum,[food,grams])=>sum+planFoods[food][2]*grams/100,0);
 const ingredients=dish.ingredients.map(([food,grams])=>({food,grams:Math.max(1,Math.round(grams*budget/base))}));
 return {moment,name:dish.name,ingredients,kcal:Math.round(ingredients.reduce((sum,i)=>sum+planFoods[i.food][2]*i.grams/100,0)),method:dish.method};
}
export const mealPlans:MealPlan[]=calorieLevels.flatMap((target,tier)=>Array.from({length:tier<6?72:71},(_,n)=>{
 const b=breakfast[n%10],l=lunch[(Math.floor(n/10)+Math.floor(n/60))%6],s=snacks[(n*3+Math.floor(n/10))%10],d=dinner[(n*7+Math.floor(n/10))%10];
 if(!b||!l||!s||!d)throw new Error('Missing meal template');
 const meals=[portion(b,target*.25,'Desayuno'),portion(l,target*.35,'Almuerzo'),portion(s,target*.15,'Merienda'),portion(d,target*.25,'Cena')];
 return {id:`menu-${target}-${n+1}`,number:n+1,target,kcal:meals.reduce((sum,m)=>sum+m.kcal,0),goal:planGoals[n%4]??'Mantenimiento',meals};
}));
