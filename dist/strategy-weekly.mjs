// City-specific strategy, exclusive partnership and personal weekly league.
// Rewards and progress are calculated exclusively from persistent game state.
import {recordCommand} from './command-capture.mjs?v=241';
import {tutorialStep} from './tutorial-core.mjs?v=2500';
import {cityIndex} from './farm-rules.mjs?v=2421';
const CITIES=['kirov','kazan','ufa','perm','ekb','novosibirsk','barnaul','krasnoyarsk','penza','volgograd','stavropol','krasnodar','rostov','voronezh','bryansk','vladimir','nizhny','vologda','spb','moscow'];
const int=(n,max=1e12)=>Number.isFinite(n)?Math.min(max,Math.max(0,Math.floor(n))):0;
const clockDay=now=>Math.floor((now+3*3600000)/86400000);
const city=s=>s.network?.active||'kirov';
const available=s=>s.rulesRevision===3&&CITIES.includes(city(s))&&s.network?.unlocked?.includes(city(s))&&s.levels?.cow>0&&!tutorialStep(s);
export const strategyModes=[
 {id:'balanced',name:'Универсальная ферма',short:'Баланс',description:'Спокойное развитие без дополнительных изменений.',benefit:'Без дополнительных условий',tradeoff:'Без специализации',icon:'balance',bonus:{},time:{}},
 {id:'volume',name:'Большой надой',short:'Объёмы',description:'Больше молока с каждого цикла. Выгодно для регулярных продаж и крупных поставок.',benefit:'+14% к размеру надоя',tradeoff:'−8% к базовой цене проверенного молока',icon:'milk',bonus:{yield:.14,premium:-.08},time:{}},
 {id:'premium',name:'Высокое качество',short:'Качество',description:'Охлаждай и проверяй партии, чтобы получать больше за качественное молоко.',benefit:'+16% к базовой цене проверенного молока',tradeoff:'−7% к размеру надоя',icon:'lab',bonus:{premium:.16,yield:-.07},time:{}},
 {id:'express',name:'Быстрая доставка',short:'Логистика',description:'Меньше времени в пути и выше оплата рейсов молоковоза.',benefit:'−18% времени рейса · +7% к базовой оплате рейса',tradeoff:'−5% к размеру надоя',icon:'truck',bonus:{route:.07,yield:-.05},time:{dispatch:.82}}
];
const modeById=id=>strategyModes.find(m=>m.id===id);
export const strategyUnlocked=s=>available(s)&&s.levels.cow>=2&&(s.levels.barn||0)>=1;
const blank=()=>({mode:'balanced',changedDay:null,partner:false});
const rowFor=s=>s.strategy?.cities?.[city(s)]||blank();
const weeklyDefs=[
 {id:'milk',name:'Молочная неделя',description:'Собрать молоко в любых своих хозяйствах после записи в лигу.',unit:'л',icon:'milk'},
 {id:'quality',name:'Неделя качества',description:'Успешно завершать игровые проверки молока с 4Sensor.',unit:'проверок',icon:'lab'},
 {id:'delivery',name:'Неделя поставок',description:'Доставлять молоко молоковозом по организованным маршрутам.',unit:'рейсов',icon:'truck'}
];
const weeklyById=id=>weeklyDefs.find(x=>x.id===id);
const validWeek=n=>Number.isSafeInteger(n)&&n>=0&&n<=100000&&((n+3)%7===0);
export function cleanStrategy(raw){
 const cities={};
 for(const c of CITIES){const r=raw?.cities?.[c];if(!r||typeof r!=='object')continue;cities[c]={mode:modeById(r.mode)?r.mode:'balanced',changedDay:Number.isSafeInteger(r.changedDay)&&r.changedDay>=0&&r.changedDay<=100000?r.changedDay:null,partner:!!r.partner};}
 const w=raw?.weekly,weekly=w&&validWeek(w.week)&&weeklyById(w.id)&&Number.isSafeInteger(w.target)&&w.target>=1&&w.target<=5000?{week:w.week,id:w.id,base:int(w.base),target:w.target,tier:int(w.tier,3)}:null;
 const medals={};
 for(const k of Object.keys(raw?.medals||{}).filter(k=>validWeek(Number(k))&&String(Number(k))===k).sort((a,b)=>Number(a)-Number(b)).slice(-52)){
  const r=raw.medals[k];if(weeklyById(r?.id)&&Number.isSafeInteger(r.tier)&&r.tier>=1&&r.tier<=3)medals[k]={id:r.id,tier:r.tier};
 }
 return {version:1,cities,weekly,medals};
}
export function ensureStrategy(s){s.strategy??=cleanStrategy();s.strategy.cities??={};s.strategy.medals??={};return s.strategy;}
const row=s=>(ensureStrategy(s).cities[city(s)]??=blank());
export function strategyMode(s){return strategyUnlocked(s)?modeById(rowFor(s).mode)||strategyModes[0]:strategyModes[0];}
function modeEligibility(s,id){
 if(!strategyUnlocked(s))return 'Нужны 2 коровы, коровник и пройденное обучение';
 if(id==='premium'&&!s.levels.lab)return 'Построй лабораторию';
 if(id==='express'&&!s.levels.cooler)return 'Построй охладитель';
 return '';
}
export function strategyOptions(s,now=Date.now()){
 const current=strategyMode(s),r=rowFor(s),day=clockDay(now),pending=!!s.dispatch?.cities?.[city(s)]?.pending;
 return {unlocked:strategyUnlocked(s),current:current.id,changeAt:(day+1)*86400000-3*3600000,options:strategyModes.map(x=>{
  const reason=modeEligibility(s,x.id)||(pending?'Сначала дождись завершения рейса':r.changedDay!==null&&day<=r.changedDay?'Следующая смена завтра':'');
  return {...x,selected:x.id===current.id,canChoose:!reason&&x.id!==current.id,reason:x.id===current.id?'Текущая стратегия':reason};
 })};
}
export function setFarmStrategy(s,id,now=Date.now()){
 const q=strategyOptions(s,now).options.find(x=>x.id===id);if(!q?.canChoose)return false;
 const r=row(s);r.mode=id;r.changedDay=clockDay(now);recordCommand('setFarmStrategy',[id]);return true;
}
// Fictional partner names, not claims about real clients. Every city has an
// exclusive, single-use contract, category and preparation objective.
const contracts=[
 ['Вятская пекарня','Завтрак для города','raw',20,'orders',2,'board',.04,'Вятский колос'],
 ['Казанская сыроварня','Свежая молочная партия','chilled',35,'cold',50,'chilled',.04,'Волжская волна'],
 ['Башкирская молочная','Большая утренняя партия','raw',45,'milk',90,'yield',.03,'Башкирское солнце'],
 ['Камская семейная ферма','Партия заботливого хозяйства','chilled',45,'care',90,'careTime',.05,'Камский лист'],
 ['Уральский центр качества','Контроль качества','certified',30,'checks',2,'premium',.04,'Уральский кристалл'],
 ['Сибирская столовая','Поставка по маршруту','raw',60,'routes',1,'route',.04,'Сибирский молоковоз'],
 ['Алтайская маслодельня','Альпийское молоко','chilled',65,'milk',200,'yield',.03,'Алтайский цветок'],
 ['Енисейский молочный двор','Холодовая цепь','chilled',70,'cold',150,'coolTime',.05,'Енисейская снежинка'],
 ['Сурская пекарня','Хлеб и молоко','raw',70,'orders',5,'board',.04,'Сурский хлеб'],
 ['Волжское кафе','Партия для десертов','chilled',75,'cold',180,'chilled',.04,'Волжская кружка'],
 ['Кавказская молочная лавка','Комфортное стадо','raw',80,'care',95,'careTime',.05,'Кавказский венок'],
 ['Кубанская семейная сыроварня','Кубанский надой','raw',90,'milk',350,'yield',.03,'Кубанское поле'],
 ['Донской кооператив','Точный молочный маршрут','chilled',95,'routes',2,'route',.04,'Донской компас'],
 ['Чернозёмная сыроварня','Проверенное сырьё','certified',80,'checks',3,'premium',.04,'Чернозёмная медаль'],
 ['Лесная молочная ярмарка','Партия для местной ярмарки','raw',100,'orders',8,'board',.04,'Брянская ель'],
 ['Владимирская лаборатория','Партия с контролем качества','certified',90,'checks',4,'premium',.04,'Золотое кольцо'],
 ['Молочный двор на Стрелке','Торговый маршрут','chilled',105,'routes',3,'route',.04,'Волжский маяк'],
 ['Вологодская маслодельня','Северное охлаждение','chilled',110,'cold',400,'coolTime',.05,'Северная снежинка'],
 ['Балтийская премиальная ферма','Отборная партия','certified',100,'checks',5,'premium',.04,'Балтийская жемчужина'],
 ['Партнёрский центр столицы','Флагманская поставка','certified',120,'routes',4,'board',.04,'Пегас ТИАН']
].map(([client,title,grade,milk,gate,goal,bonusKind,bonus,badge],i)=>({city:CITIES[i],client,title,grade,milk,gate,goal,bonusKind,bonus,badge}));
const bonusLabels={board:'+4% к базовой награде заказов',chilled:'+4% к базовой цене охлаждённого молока',yield:'+3% к размеру надоя',careTime:'−5% к интервалу автоухода',premium:'+4% к базовой цене проверенного молока',route:'+4% к базовой оплате рейса',coolTime:'−5% времени охлаждения'};
const gradeLabels={raw:'Любое молоко',chilled:'Охлаждённое или проверенное молоко',certified:'Молоко после успешной проверки'};
const gateLabels={orders:'Выполнены заказы в городе',milk:'Собрано молока в городе',cold:'Охлаждено молока в городе',checks:'Успешные проверки в городе',routes:'Завершены рейсы в городе',care:'Корм и вода на ферме'};
const gateUnits={orders:'заказов',milk:'л',cold:'л',checks:'проверок',routes:'рейсов',care:'%'};
function objective(s,gate){const p=s.production||{};switch(gate){
 case 'orders':return int(s.network?.orders?.[city(s)]);
 case 'milk':return int(p.totalMilk);
 case 'cold':return int(p.totalCooled);
 case 'checks':return int(p.released);
 case 'routes':return int(s.dispatch?.cities?.[city(s)]?.routes);
 case 'care':return int(Math.min(p.feed||0,p.water||0),100);
 default:return 0;
}}
function partner(s){return contracts[cityIndex(s)];}
function stock(s){const p=s.production||{};return {raw:int(p.raw),chilled:int(p.cooled),certified:int(s.milk)};}
const keysFor=grade=>grade==='raw'?['raw','chilled','certified']:grade==='chilled'?['chilled','certified']:['certified'];
function contractReward(s,q){
 const l=s.levels||{},unit=q.grade==='raw'?2:q.grade==='chilled'?3+Math.min(3,(l.cooler||0)*.25):5+Math.min(12,l.lab||0);
 return Math.ceil(q.milk*unit*Math.pow(1.14,cityIndex(s))*1.45);
}
export function cityOpportunity(s){
 const q=partner(s),r=rowFor(s),l=s.levels||{},st=stock(s),have=keysFor(q.grade).reduce((a,k)=>a+st[k],0),progress=objective(s,q.gate);
 const lock=!available(s)?'Заверши обучение и купи корову':!strategyUnlocked(s)?'Нужны 2 коровы и коровник':q.grade==='certified'&&!l.lab?'Нужна лаборатория':q.grade!=='raw'&&!l.cooler?'Нужен охладитель':q.gate==='routes'&&!l.cooler?'Нужен охладитель для маршрутов':q.gate==='checks'&&!l.lab?'Нужна лаборатория':q.gate==='cold'&&!l.cooler?'Нужен охладитель':'';
 return {...q,available:!lock,lock,gradeLabel:gradeLabels[q.grade],objectiveLabel:gateLabels[q.gate],objectiveUnit:gateUnits[q.gate],current:progress,stock:have,reward:contractReward(s,q),claimed:r.partner,benefit:bonusLabels[q.bonusKind],ready:!lock&&!r.partner&&progress>=q.goal&&have>=q.milk};
}
export function fulfillCityOpportunity(s){
 const q=cityOpportunity(s);if(!q.ready)return 0;
 const st=stock(s),p=s.production;let left=q.milk;
 const used={raw:0,chilled:0,certified:0};for(const k of keysFor(q.grade)){const n=Math.min(left,st[k]);used[k]=n;left-=n;}
 if(left>0||!p)return 0;
 p.raw-=used.raw;p.cooled-=used.chilled;s.milk-=used.certified;
 row(s).partner=true;s.money+=q.reward;s.earned+=q.reward;s.orders=(s.orders||0)+1;
 recordCommand('fulfillCityOpportunity',[]);return q.reward;
}
export function cityPartnerships(s){return contracts.filter(q=>s.network?.unlocked?.includes(q.city)&&s.strategy?.cities?.[q.city]?.partner).map(q=>({city:q.city,client:q.client,badge:q.badge,benefit:bonusLabels[q.bonusKind]}));}
// Signed fractional additions to production or base price; time factors are
// multiplicative. All old saves remain exactly balanced before choosing.
export function strategyBonus(s,kind){
 if(!available(s))return 0;
 const m=strategyMode(s),p=partner(s),v=m.bonus[kind]||0;
 return v+(rowFor(s).partner&&p.bonusKind===kind?p.bonus:0);
}
export function strategyTime(s,kind){
 if(!available(s))return 1;
 const m=strategyMode(s),p=partner(s);
 const key=kind==='cooling'?'coolTime':kind==='care'?'careTime':'';
 return (m.time[kind]||1)*(rowFor(s).partner&&p.bonusKind===key?1-p.bonus:1);
}
// Personal league uses one chosen challenge per Moscow calendar week.
// Progress is a delta in server-owned cumulative counters across all farms.
export function leagueWeek(now=Date.now()){const d=clockDay(now);return d-((d+3)%7);}
const farms=s=>[...Object.entries(s.network?.farms||{}).filter(([id])=>id!==city(s)&&s.network?.unlocked?.includes(id)).map(([,f])=>f),s];
function metric(s,id){
 if(id==='milk')return int(s.collected);
 if(id==='quality')return int(farms(s).reduce((n,f)=>n+int(f.production?.released),0));
 if(id==='delivery')return int(CITIES.reduce((n,id)=>n+(s.network?.unlocked?.includes(id)?int(s.dispatch?.cities?.[id]?.routes):0),0));
 return 0;
}
function weeklyLock(s,id){
 if(!available(s))return 'Заверши обучение и купи корову';
 const fs=farms(s);
 if(id==='quality'&&!fs.some(f=>f.levels?.lab>0))return 'Построй лабораторию в одном из городов';
 if(id==='delivery'&&!fs.some(f=>f.levels?.cooler>0&&f.levels?.cow>=2))return 'Нужны 2 коровы и охладитель';
 return '';
}
function target(s,id,now){
 const fs=farms(s),herd=fs.reduce((n,f)=>n+int(f.levels?.cow,100),0),labs=fs.reduce((n,f)=>n+int(f.levels?.lab,100),0);
 const left=Math.max(1,7-(clockDay(now)-leagueWeek(now))),ratio=left/7;
 if(id==='milk')return Math.max(30,Math.ceil(Math.min(600,120+herd*18)*ratio/10)*10);
 if(id==='quality')return Math.max(1,Math.ceil(Math.min(5,2+Math.floor(labs/4))*ratio));
 return Math.max(1,Math.ceil(Math.min(4,2+Math.floor((s.network?.unlocked?.length||1)/5))*ratio));
}
const medalLabels=['Без медали','Бронза','Серебро','Золото'];
export function weeklyLeague(s,now=Date.now()){
 const week=leagueWeek(now),a=s.strategy?.weekly,w=a?.week===week?a:null,end=(week+7)*86400000-3*3600000;
 const offers=weeklyDefs.map(q=>({...q,target:target(s,q.id,now),lock:weeklyLock(s,q.id)}));
 const archive=Object.entries(s.strategy?.medals||{}).map(([k,r])=>({week:Number(k),...r,label:medalLabels[r.tier],name:weeklyById(r.id)?.name||''})).sort((a,b)=>b.week-a.week);
 if(!w)return {week,end,available:available(s),offers,active:null,archive};
 const n=Math.max(0,metric(s,w.id)-w.base),tier=Math.min(3,Math.floor(n/w.target)),next=Math.min(3,w.tier+1),q=weeklyById(w.id);
 return {week,end,available:s.rulesRevision===3&&!!s.network?.unlocked?.length,offers,archive,active:{...q,...w,progress:n,attained:tier,ready:tier>w.tier,complete:w.tier===3,label:medalLabels[w.tier],nextLabel:medalLabels[next],nextGoal:next*w.target}};
}
export function enterWeeklyLeague(s,id,now=Date.now()){
 const q=weeklyLeague(s,now),offer=q.offers.find(x=>x.id===id);if(q.active||!offer||offer.lock)return false;
 const r=ensureStrategy(s);r.weekly={week:q.week,id,base:metric(s,id),target:offer.target,tier:0};recordCommand('enterWeeklyLeague',[id]);return true;
}
export function claimWeeklyMedal(s,now=Date.now()){
 const q=weeklyLeague(s,now),a=q.active;if(!a?.ready||!q.available)return false;
 const r=ensureStrategy(s);r.weekly.tier=a.attained;r.medals[q.week]={id:a.id,tier:a.attained};
 const keys=Object.keys(r.medals).sort((a,b)=>Number(a)-Number(b));for(const k of keys.slice(0,Math.max(0,keys.length-52)))delete r.medals[k];
 recordCommand('claimWeeklyMedal',[]);return true;
}

// Pure persisted-score projection for an optional real server leaderboard.
// The server must read each authenticated player's saved state; no client
// score, rank or player name is accepted here. Ranking should compare raw
// verified units within category, not normalized targets (late starts differ).
export function weeklyProgress(s,now=Date.now()){
 const week=leagueWeek(now),w=s.strategy?.weekly,eligible=!!(s.rulesRevision===3&&w&&w.week===week&&weeklyById(w.id)&&Number.isSafeInteger(w.base)&&w.base>=0&&Number.isSafeInteger(w.target)&&w.target>=1&&w.target<=5000);
 if(!eligible)return {week,category:null,eligible:false,score:0,target:0,normalized:0,tier:0};
 const score=Math.max(0,metric(s,w.id)-w.base);
 return {week,category:w.id,eligible:true,score,target:w.target,normalized:Math.min(300,Math.floor(score/w.target*100)),tier:int(w.tier,3)};
}
