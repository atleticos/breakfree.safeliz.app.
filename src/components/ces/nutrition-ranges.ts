import { z } from 'zod';
export const metabolicSchema=z.object({weight:z.coerce.number().min(35).max(300),height:z.coerce.number().min(120).max(230),age:z.coerce.number().int().min(18).max(80),sex:z.enum(['femenino','masculino']),activity:z.enum(['1.2','1.375','1.55','1.725'])});
export type MetabolicInput=z.infer<typeof metabolicSchema>;
export type NutritionGoal='Entrenamiento'|'Superávit'|'Mantenimiento'|'Déficit';
export function nutritionRanges(input:unknown){
 const parsed=metabolicSchema.safeParse(input);if(!parsed.success)return null;
 const {weight,height,age,sex,activity}=parsed.data;
 const bmr=Math.round(10*weight+6.25*height-5*age+(sex==='masculino'?5:-161));
 return rangesFromBmr(bmr,activity,sex,weight/(height/100)**2);
}
export function rangesFromBmr(bmr:number,activity:string,sex?:string,bmi?:number){
 if(!Number.isFinite(bmr)||bmr<500||bmr>4000||!['1.2','1.375','1.55','1.725'].includes(activity))return null;
 const maintenance=Math.round(bmr*Number(activity));const floor=Math.max(bmr,sex==='femenino'?1200:1500);
 const ranges:Record<NutritionGoal,{min:number;max:number}>={
  'Déficit':{min:Math.ceil(Math.max(floor,maintenance*.8)),max:Math.floor(maintenance*.9)},
  'Mantenimiento':{min:Math.ceil(Math.max(floor,maintenance*.95)),max:Math.floor(maintenance*1.05)},
  'Superávit':{min:Math.ceil(maintenance*1.05),max:Math.floor(maintenance*1.1)},
  'Entrenamiento':{min:Math.ceil(Math.max(floor,maintenance*.95)),max:Math.floor(maintenance*1.1)},
 };
 if(bmi!==undefined&&bmi<18.5)ranges['Déficit']={min:1,max:0};
 return {bmr,maintenance,bmi,floor,ranges};
}
