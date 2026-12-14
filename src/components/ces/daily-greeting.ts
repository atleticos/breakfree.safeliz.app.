const greetings = {
 es: ['Hoy sumamos un paso, {name}.','A tu ritmo, {name}.','Un buen día para moverte, {name}.','Lo pequeño también cuenta, {name}.','Seguimos construyendo hábitos, {name}.','Hoy tienes una nueva oportunidad, {name}.','Un poco de movimiento, un poco de bienestar, {name}.','Tu constancia suma, {name}.','Vamos paso a paso, {name}.','Hoy también cuenta, {name}.','Haz espacio para cuidarte, {name}.','Cada día aprendemos algo, {name}.','Encuentra tu ritmo de hoy, {name}.','Aquí seguimos, {name}.'],
 fr: ['Un pas de plus aujourd’hui, {name}.','À ton rythme, {name}.','Une belle journée pour bouger, {name}.','Les petites choses comptent aussi, {name}.','On continue à construire des habitudes, {name}.','Une nouvelle opportunité aujourd’hui, {name}.','Un peu de mouvement, un peu de bien-être, {name}.','Ta constance fait la différence, {name}.','Pas à pas, {name}.','Aujourd’hui compte aussi, {name}.','Prends du temps pour toi, {name}.','Chaque jour on apprend, {name}.','Trouve ton rythme du jour, {name}.','On est toujours là, {name}.'],
 pt: ['Mais um passo hoje, {name}.','No seu ritmo, {name}.','Um bom dia para se mexer, {name}.','As pequenas coisas também contam, {name}.','Seguimos construindo hábitos, {name}.','Hoje você tem uma nova oportunidade, {name}.','Um pouco de movimento, um pouco de bem-estar, {name}.','Sua constância soma, {name}.','Passo a passo, {name}.','Hoje também conta, {name}.','Reserve um tempo para se cuidar, {name}.','Todo dia aprendemos algo, {name}.','Encontre o seu ritmo de hoje, {name}.','Aqui seguimos, {name}.'],
 en: ['One more step today, {name}.','At your own pace, {name}.','A good day to move, {name}.','Small things count too, {name}.','Keep building habits, {name}.','A fresh opportunity today, {name}.','A little movement, a little wellbeing, {name}.','Your consistency adds up, {name}.','One step at a time, {name}.','Today counts too, {name}.','Make time for yourself, {name}.','Every day we learn, {name}.','Find today’s rhythm, {name}.','Here we go again, {name}.'],
};
export function dailyGreeting(date: Date, name: string, language: 'es' | 'en' | 'fr' | 'pt') { const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000); const list = greetings[language]; return (list[day % list.length] ?? list[0] ?? '').replace('{name}', name); }
export type GreetingHistory = { date: string; index: number }[];
export function chooseDailyGreeting(date: Date, history: GreetingHistory): { index: number; history: GreetingHistory } {
 const key = `${date.getFullYear()}-${date.getMonth()+1}-${date.getDate()}`;
 const existing = history.find(item=>item.date===key);
 if(existing) return {index:existing.index,history};
 const recent = new Set(history.slice(-13).map(item=>item.index));
 const day = Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
 let index=day%greetings.es.length;
 for(let i=0;i<greetings.es.length;i++){const candidate=(index+i)%greetings.es.length;if(!recent.has(candidate)){index=candidate;break;}}
 return {index,history:[...history,{date:key,index}].slice(-30)};
}
export function rememberedGreeting(date: Date,name:string,language:'es'|'en'|'fr'|'pt',accountId:string) {
 const key=`breakfree-greetings:${accountId}`;
 try { const raw=JSON.parse(localStorage.getItem(key)??'[]');const history:GreetingHistory=Array.isArray(raw)?raw.filter(item=>typeof item.date==='string'&&Number.isInteger(item.index)&&item.index>=0&&item.index<greetings.es.length):[];const next=chooseDailyGreeting(date,history);localStorage.setItem(key,JSON.stringify(next.history));return (greetings[language][next.index]??'').replace('{name}',name); }
 catch {return dailyGreeting(date,name,language);}
}
