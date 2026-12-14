import { describe,it,expect } from 'vitest';
import { portionGrams,validFoodGrams } from '../components/ces/food-portions';
import { scaledFood } from '../components/ces/nutrition-model';
describe('food measures',()=>{
 it('converts food-specific measures without assuming volume is weight',()=>{expect(portionGrams({measure:'tbsp',count:2,gramsPerMeasure:12})).toBe(24);expect(portionGrams({measure:'glass-large',count:1.5,gramsPerMeasure:300})).toBe(450);});
 it('rejects invalid and excessive weights',()=>{for(const value of [NaN,Infinity,0,-5,10001])expect(validFoodGrams(value)).toBe(false);expect(validFoodGrams(30)).toBe(true);});
 it('scales nutrients and preserves photograph',()=>{const food={name:'Pan',grams:100,kcal:200,protein:10,carbs:30,fat:4,source:'manual' as const,image:'photo.jpg'};expect(scaledFood(food,60)).toMatchObject({grams:60,kcal:120,protein:6,image:'photo.jpg'});});
});