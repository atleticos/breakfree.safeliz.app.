import { describe,it,expect } from 'vitest';
import { waterGoal,bmi,weightGoalProgress,dailyStats,stockAfter,canCertify,goalState,measuresSchema } from '@/lib/wellness-model';
import { staffViewAllowed } from '@/components/ces/staff-access';
describe('owner wellness rules',()=>{
 it('80kg means 2.8L, and missing weight has no invented target',()=>{expect(waterGoal(80)).toBe(2.8);expect(waterGoal(73)).toBe(2.6);expect(waterGoal(null)).toBeNull();});
 it('BMI uses kg and metres, only with known height',()=>{expect(bmi(80,180)).toBe(24.7);expect(bmi(80,undefined)).toBeNull();});
 it('goal supports loss or gain and caps overshoot',()=>{expect(weightGoalProgress(80,75,70)).toBe(50);expect(weightGoalProgress(60,65,70)).toBe(50);expect(weightGoalProgress(80,65,70)).toBe(100);});
 it('sleep counts actual dates in 7–9 hours, not missing days',()=>{const rows=[6,7,9,10].map((v,i)=>({id:String(i),metric:'sleep_hours',value:v,value2:null,measured_on:`2026-12-0${i+1}`}));expect(dailyStats(rows,'sleep_hours',7,9)).toMatchObject({mean:8,met:2,count:4});});
 it('exercise target is 30–60 minutes',()=>{const rows=[29,30,60,61].map((v,i)=>({id:String(i),metric:'exercise_minutes',value:v,value2:null,measured_on:`2026-12-0${i+1}`}));expect(dailyStats(rows,'exercise_minutes',30,60).met).toBe(2);});
 it('dated clinical and habit measures are accepted, invalid dates rejected',()=>{const value={memberId:'00000000-0000-4000-8000-000000000001',date:'2026-12-01',entries:[{metric:'oxygen',value:98,value2:null},{metric:'water_liters',value:2.8,value2:null}]};expect(measuresSchema.safeParse(value).success).toBe(true);expect(measuresSchema.safeParse({...value,date:'2026-02-30'}).success).toBe(false);});
});
describe('stock and certification',()=>{
 it('stock never goes negative',()=>{expect(stockAfter(3,-3)).toBe(0);expect(()=>stockAfter(3,-4)).toThrow();});
 it('requires sequential certification and real validation notes',()=>{expect(canCertify(0,1,'Ficha revisada')).toBe(true);expect(canCertify(0,9,'Habilitar')).toBe(false);expect(canCertify(8,9,'Pedido confirmado')).toBe(true);expect(canCertify(8,9,'')).toBe(false);});
 it('stock and certification visible only to allowed managers and assistants',()=>{for(const p of ['gerente','administrador','asistente'])expect(staffViewAllowed(p,'stock')).toBe(true);expect(staffViewAllowed('consultor','stock')).toBe(false);expect(staffViewAllowed('cliente','certificacion')).toBe(false);});
 it('unknown indicators do not meet targets',()=>{expect(goalState(null,2)).toBe('Sin datos');expect(goalState(2,3)).toBe('Por debajo');expect(goalState(3,3)).toBe('Cumple');});
});
