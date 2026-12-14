import { describe, expect, it } from 'vitest';
import { dailyGreeting, chooseDailyGreeting, type GreetingHistory } from '../components/ces/daily-greeting';
describe('Daily greeting',()=>{
 it('stays stable within a local date and changes the next day',()=>{const a=dailyGreeting(new Date(2026,9,5,1),'Alex','es');expect(dailyGreeting(new Date(2026,9,5,23),'Alex','es')).toBe(a);expect(dailyGreeting(new Date(2026,9,6),'Alex','es')).not.toBe(a);});
 it('uses the selected language and the real name',()=>{expect(dailyGreeting(new Date(2026,9,5),'Carla','en')).toContain('Carla');expect(dailyGreeting(new Date(2026,9,5),'Carla','en')).not.toBe(dailyGreeting(new Date(2026,9,5),'Carla','es'));});
});

describe('Recent greeting history',()=>{
 it('excludes the last thirteen greetings even on non-consecutive visits',()=>{let history:GreetingHistory=[];for(let i=0;i<40;i++){const previous=history.slice(-13).map(item=>item.index);const result=chooseDailyGreeting(new Date(2026,0,1+i*3),history);expect(previous).not.toContain(result.index);history=result.history;}});
 it('reuses the same greeting on repeat visits that day',()=>{const date=new Date(2026,9,5);const first=chooseDailyGreeting(date,[]);expect(chooseDailyGreeting(date,first.history)).toEqual(first);});
});
