import {managementTankCapacity} from './farm-management.mjs?v=2500';
import {recordCommand} from './command-capture.mjs?v=241';
import {cityFactor,penLevelFor} from './farm-rules.mjs?v=2421';
import {cleanPlay} from './farm-play.mjs?v=2421';
import {ensureProduction,cleanProduction} from './production.mjs?v=2500';
import {cleanCityClaims} from './city-achievements.mjs?v=2421';
import {cleanBoard} from './order-board.mjs?v=2500';
// Cities reflect the company's published regional contacts. Themes are fictional
// game environments inspired by the regions, not representations of real offices.
export const cities=[
 ['kirov','Киров',58.60,49.66,'forest','Вятские леса','Стартовая семейная ферма'],
 ['kazan','Казань',55.79,49.12,'volga','Волжские берега','Первые крупные контракты'],
 ['ufa','Уфа',54.73,55.96,'ural','Холмы Башкирии','Развитие стада'],
 ['perm','Пермь',58.01,56.25,'forest','Камские просторы','Ферма нового поколения'],
 ['ekb','Екатеринбург',56.84,60.61,'ural','Уральские горы','Технологии производства'],
 ['novosibirsk','Новосибирск',55.03,82.92,'siberia','Сибирские просторы','Сеть поставок'],
 ['barnaul','Барнаул',53.35,83.78,'siberia','Алтайские поля','Расширение хозяйства'],
 ['krasnoyarsk','Красноярск',56.02,92.89,'siberia','Енисей и сопки','Дальние маршруты'],
 ['penza','Пенза',53.20,45.02,'field','Сурские поля','Стабильный рост'],
 ['volgograd','Волгоград',48.71,44.51,'south','Волжские степи','Южные поставки'],
 ['stavropol','Ставрополь',45.04,41.97,'south','Предгорья Кавказа','Новые перспективы'],
 ['krasnodar','Краснодар',45.04,38.98,'south','Кубанские поля','Крупное хозяйство'],
 ['rostov','Ростов-на-Дону',47.24,39.70,'south','Донские просторы','Логистический центр'],
 ['voronezh','Воронеж',51.66,39.20,'field','Чернозёмные поля','Качественные партии'],
 ['bryansk','Брянск',53.24,34.36,'forest','Лесные угодья','Новые партнёры'],
 ['vladimir','Владимир',56.13,40.41,'field','Золотое кольцо','Современный комплекс'],
 ['nizhny','Нижний Новгород',56.33,44.00,'volga','Волга и Ока','Торговый центр'],
 ['vologda','Вологда',59.22,39.89,'north','Северные луга','Молочная традиция'],
 ['spb','Санкт-Петербург',59.94,30.31,'north','Северная столица','Премиальные поставки'],
 ['moscow','Москва',55.75,37.62,'capital','Головной офис ТИАН','Финальный молочный комплекс']
].map(([id,name,lat,lon,theme,landscape,description],i)=>({id,name,lat,lon,theme,landscape,description,index:i,upgradeGoal:2+Math.floor(i/5),orderGoal:i>=8?2:1,isFinal:id==='moscow'}));
export const cityById=id=>cities.find(c=>c.id===id)||cities[0];
export const totalUpgrades=l=>Object.values(l||{}).reduce((a,b)=>a+(Number.isFinite(b)?b:0),0);
const levelSet=l=>Object.fromEntries(['cow','milker','cooler','lab',...(Object.hasOwn(l||{},'barn')?['barn']:[]),...['pen','staff','care','feeder','drinker','territory'].filter(k=>Object.hasOwn(l||{},k))].map(k=>[k,Number.isInteger(l?.[k])?Math.min(100,Math.max(0,l[k])):0]));
const nonnegative=(n,cap=1e9)=>Number.isFinite(n)?Math.min(cap,Math.max(0,n)):0;
function snapshot(s){return {levels:{...s.levels},milk:s.milk,production:JSON.parse(JSON.stringify(ensureProduction(s)))};}
export function newNetwork(s){
 return{version:1,active:'kirov',unlocked:['kirov'],farms:{},orders:{kirov:s.orders||0},revenue:{kirov:s.earned||0},baselines:{kirov:0},passive:0,finished:false};
}
export function ensureNetwork(s){
 if(!s.network)s.network=newNetwork(s);
 ensureProduction(s).auto=true;if(s.economy===2){s.network.revenue??={kirov:s.earned||0};ensureProduction(s).market=true;}
 return s.network;
}
export function cleanNetwork(raw,s){
 const n=newNetwork(s);
 let count=0;for(const c of cities){if(raw?.unlocked?.includes(c.id))count++;else break;}
 n.unlocked=cities.slice(0,Math.max(1,count)).map(c=>c.id);n.active=n.unlocked.includes(raw?.active)?raw.active:'kirov';
 n.passive=nonnegative(raw?.passive,100000);n.finished=!!raw?.finished&&n.unlocked.includes('moscow');n.previewReady=!!raw?.previewReady;
 n.orders={};n.baselines={};n.revenue={};n.boards={};n.cityAwards={};n.play={};n.xp=Math.max(0,Math.floor(nonnegative(raw?.xp)));
 for(const id of n.unlocked){
  n.cityAwards[id]=cleanCityClaims(raw?.cityAwards?.[id],cityById(id).index);n.boards[id]=cleanBoard(raw?.boards?.[id]);n.play[id]=cleanPlay(raw?.play?.[id]);
  n.orders[id]=Math.floor(nonnegative(raw?.orders?.[id]));n.revenue[id]=Math.floor(nonnegative(raw?.revenue?.[id],1e12));n.baselines[id]=Math.floor(nonnegative(raw?.baselines?.[id],400));
  if(id===n.active)continue;
  const f=raw?.farms?.[id];if(!f)continue;
  const levels=levelSet(f.levels),mock={levels,rulesRevision:s.rulesRevision,management:s.management,network:{active:id},milk:0};const milk=mock.milk=nonnegative(f.milk,managementTankCapacity(mock));
  n.farms[id]={levels,milk,production:cleanProduction(f.production,mock)};
 }
 return n;
}
export function activeCity(s){return cityById(ensureNetwork(s).active);}
// The first two chapters teach the loop. Each following region has a real
// growth target rather than repeating the same entry-level checklist.
export function cityRequirements(index){
 const i=Math.max(0,Math.min(19,index||0));if(i<2)return {upgrades:12,orders:6,revenueMultiplier:1,levels:{cow:4,barn:1,milker:1,cooler:1}};
 const equipment=Math.min(6,2+Math.floor((i-2)/4));
 return {upgrades:18+(i-2)*3,orders:10+(i-2)*2,revenueMultiplier:1.55+(i-2)*.25,
  levels:{cow:Math.min(16,6+Math.floor((i-2)/2)),barn:equipment,milker:equipment,cooler:equipment,...(i>=5?{staff:Math.min(4,1+Math.floor((i-5)/5))}:{}),...(i>=8?{territory:Math.min(6,2+Math.floor((i-8)/3))}:{}),...(i>=10?{care:Math.min(4,1+Math.floor((i-10)/3))}:{})}};
}
const infrastructureNames={cow:'Коровы',barn:'Коровник',milker:'Автодоение',cooler:'Охладитель',staff:'Сотрудники',territory:'Благоустройство',care:'Автоуход'};
export function cityProgress(s,id){
 const n=ensureNetwork(s),base=cityById(id),req=cityRequirements(base.index),modern=s.economy===2&&s.rulesRevision===3;
 const c=s.economy===2?{...base,upgradeGoal:modern?req.upgrades:12+Math.floor(base.index/3)*3,orderGoal:modern?req.orders:6+Math.floor(base.index/4)*2,revenueGoal:modern?Math.ceil(1800*cityFactor(base.index)*req.revenueMultiplier):1800+base.index*800}:base;
 const levels=id===n.active?s.levels:n.farms[id]?.levels||{};
 const upgrades=Math.max(0,totalUpgrades(levels)-(n.baselines[id]||0)),orders=n.orders[id]||0,revenue=n.revenue?.[id]||0;
 const requirements=s.economy===2?Object.entries(modern?req.levels:{cow:4,barn:1,milker:1,cooler:1}).map(([id,needed])=>({id,name:infrastructureNames[id],needed,current:levels[id]||0,done:(levels[id]||0)>=needed})):[];
 const infra=requirements.every(r=>r.done);
 return{city:c,upgrades,orders,revenue,infra,requirements,done:upgrades>=c.upgradeGoal&&orders>=c.orderGoal&&revenue>=(c.revenueGoal||0)&&infra};
}
export function cityStatus(s,id){
 const n=ensureNetwork(s),c=cityById(id);
 if(n.active===id)return 'active';
 if(n.unlocked.includes(id))return 'opened';
 if(c.index===n.unlocked.length&&cityProgress(s,cities[c.index-1].id).done)return 'available';
 return 'locked';
}
export function recordCityRevenue(s,amount){const n=ensureNetwork(s);n.revenue??={};n.revenue[n.active]=(n.revenue[n.active]||0)+Math.max(0,Number(amount)||0);}
export function recordCityOrders(s,amount){const n=ensureNetwork(s);n.orders[n.active]=(n.orders[n.active]||0)+Math.max(0,Math.floor(amount));}
export function travel(s,id){recordCommand('travel',[id]);
 const n=ensureNetwork(s),status=cityStatus(s,id);
 if(!['available','opened'].includes(status))return false;
 n.farms[n.active]=snapshot(s);
 if(status==='available'){
  n.unlocked.push(id);n.orders[id]=0;n.revenue??={};n.revenue[id]=0;
  // A starter farm is delivered by the fictional partner network. Products,
  // reputation and money are shared; the previous farm's buildings are preserved.
  const level=cityById(id).index;
  s.levels=s.economy===2?{cow:0,barn:0,milker:0,cooler:0,lab:0,...(s.rulesRevision===3?{pen:0,staff:0,care:0,feeder:0,drinker:0,territory:0}:{})}:{cow:1,milker:level>3?2:1,cooler:1,lab:level>7?1:0};
  n.baselines[id]=totalUpgrades(s.levels);s.milk=0;delete s.production;ensureProduction(s).auto=true;if(s.economy===2){ensureProduction(s).market=true;ensureProduction(s).autoTest=false;}if(s.economy===2){s.network.revenue??={kirov:s.earned||0};ensureProduction(s).market=true;}
  s.money+=s.economy===2?(s.rulesRevision===3?Math.ceil(30*cityFactor(level)):30):80+level*15;
 }else{
  const f=n.farms[id];if(!f)return false;
  s.levels={...f.levels};s.milk=f.milk;s.production=JSON.parse(JSON.stringify(f.production));
 }
 delete n.farms[id];n.active=id;return true;
}
export function passiveRate(s){
 const n=ensureNetwork(s);
 return Object.values(n.farms).reduce((sum,f)=>sum+(s.rulesRevision===3?(.04+Math.min(.6,totalUpgrades(f.levels)*.012)):(.13+Math.min(2.5,totalUpgrades(f.levels)*.035))),0);
}
export function advanceNetwork(s,seconds){
 const n=ensureNetwork(s);n.passive=Math.min(100000,n.passive+passiveRate(s)*nonnegative(seconds,7200));
}
export function claimNetworkIncome(s){recordCommand('claimNetworkIncome',[]);
 const n=ensureNetwork(s),amount=Math.floor(n.passive);if(amount<=0)return 0;
 n.passive-=amount;s.money+=amount;s.earned+=amount;return amount;
}

export function finishNetwork(s){recordCommand('finishNetwork',[]);const n=ensureNetwork(s);if(n.finished||!n.unlocked.includes('moscow')||!cityProgress(s,'moscow').done)return false;n.finished=true;s.money+=2500;s.earned+=2500;if(s.campaign)s.campaign.rep+=10;return true;}
