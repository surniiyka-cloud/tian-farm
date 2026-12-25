import {activeBoardPickup} from './order-board.mjs?v=2500';
import {strategyBonus,strategyTime} from './strategy-weekly.mjs?v=2500';
import {managementTime,managementScenarioBonus} from './farm-management.mjs?v=2500';
// Delivery routes use the same six real order slots and milk inventory as the
// existing order board. A departure reserves milk/slots, and payment becomes
// claimable only after the server clock reaches arrival. All prices are derived
// from authoritative state, never from client-provided totals.
import {boardOrders,dailyOrderStatus,orderDay} from './order-board.mjs?v=2500';
import {cityIndex} from './farm-rules.mjs?v=2421';
import {ensureProduction} from './production.mjs?v=2500';
import {addXP} from './farm-play.mjs?v=2421';
import {recordCommand} from './command-capture.mjs?v=241';
import {tutorialStep} from './tutorial-core.mjs?v=2500';
const grades=['raw','chilled','certified'];
const customerLabels=['Кофейни','Пекарни','Фермерские магазины','Сыроварни','Кондитерские','Молочные заводы'];
const cityKey=s=>s.network?.active||'kirov';
const cap=(v,max=1e9)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
const dayInt=v=>Number.isSafeInteger(v)&&v>=0&&v<1e6?v:0;
const slotId=v=>Number.isInteger(v)&&v>=0&&v<6;
const idsOk=ids=>Array.isArray(ids)&&ids.length>=2&&ids.length<=3&&ids.every(slotId)&&new Set(ids).size===ids.length;
const blank=()=>({routes:0,litres:0,distance:0,partners:Array(6).fill(0),contract:null,pending:null});
// A closed set of trusted properties makes restoration safe for historical saves.
export function cleanDispatch(raw){
 const cities={};
 for(const [id,v] of Object.entries(raw?.cities||{})){
  if(!/^[a-z]{3,15}$/.test(id)||!v||typeof v!=='object')continue;
  const r=blank();r.routes=cap(v.routes);r.litres=cap(v.litres,1e12);r.distance=cap(v.distance,1e12);
  r.partners=Array.from({length:6},(_,i)=>cap(v.partners?.[i],1e6));
  const c=v.contract;
  if(c&&slotId(c.slot)&&dayInt(c.start)&&dayInt(c.end)===c.start+6){const days=[...new Set((Array.isArray(c.days)?c.days:[]).filter(n=>Number.isSafeInteger(n)&&n>=c.start&&n<=c.end))].slice(0,3);r.contract={slot:c.slot,start:c.start,end:c.end,days,bonus:cap(c.bonus,1e12),done:days.length>=3};}
  const p=v.pending;
  if(p&&idsOk(p.ids)&&dayInt(p.day)&&Number.isSafeInteger(p.departure)&&Number.isSafeInteger(p.arrival)&&p.arrival>p.departure&&p.arrival-p.departure<=120000&&p.reward>0&&p.milk>0){
   r.pending={ids:[...p.ids],day:p.day,departure:cap(p.departure,1e15),arrival:cap(p.arrival,1e15),reward:cap(p.reward,1e12),milk:cap(p.milk,1e7),km:cap(p.km,1e5),efficient:!!p.efficient,rep:cap(p.rep,6),contractStart:dayInt(p.contractStart)};
  }
  cities[id]=r;
 }
 return {version:1,cities};
}
export function ensureDispatch(s){if(!s.dispatch)s.dispatch=cleanDispatch();s.dispatch.cities??={};return s.dispatch;}
function record(s){const d=ensureDispatch(s);return d.cities[cityKey(s)]??=blank();}
export function dispatchUnlocked(s){return s.rulesRevision===3&&!tutorialStep(s)&&s.levels.cow>=2&&s.levels.cooler>=1;}
export function dispatchCapacity(s){return Math.min(300,56+12*(s.levels.cooler||0)+8*(s.levels.staff||0)+5*cityIndex(s));}
// The rush grade is fixed for the local calendar day. These percentages are
// used on delivery routes only; the simple Sell button preserves its economy.
export function dispatchDemand(s,now=Date.now()){
 const day=orderDay(now),region=cityIndex(s);
 const available=grades.filter((g,i)=>i===0||i===1&&s.levels.cooler>0||i===2&&s.levels.lab>0);
 const grade=available[(day+region*7)%available.length]||'raw';
 return {day,grade,bonus:.08+((day+region*3)%3)*.02,label:grade==='raw'?'Свежая партия':grade==='chilled'?'Охлаждённая партия':'Молоко после анализа'};
}
// Stable local destinations are spaced around the simulated town. These
// coordinates are normalized on the logistics diagram, not real street data.
const baseStops=[[21,28],[76,19],[83,73],[27,78],[71,49],[11,53]];
function point(s,id){const [x,y]=baseStops[id],i=cityIndex(s);return {x:Math.max(8,Math.min(92,x+((i*7+id*3)%9)-4)),y:Math.max(8,Math.min(92,y+((i*5+id*7)%9)-4))};}
const depot={x:50,y:91};
function distance(s,ids){let prev=depot,sum=0;for(const id of ids){const q=point(s,id);sum+=Math.hypot(q.x-prev.x,q.y-prev.y);prev=q;}sum+=Math.hypot(depot.x-prev.x,depot.y-prev.y);return Math.round(sum/7);}
function perms(a){if(a.length===1)return [a];return a.flatMap((x,i)=>perms(a.filter((_,k)=>k!==i)).map(p=>[x,...p]));}
function partnerLevel(n){return n>=5?2:n>=2?1:0;}
export function dispatchOffers(s,now=Date.now()){
 const r=record(s),demand=dispatchDemand(s,now);
 return boardOrders(s,now).map(o=>({...o,...point(s,o.id),partner:customerLabels[o.id],deliveries:r.partners[o.id],loyalty:partnerLevel(r.partners[o.id]),demand:o.grade===demand.grade}));
}
function allocate(s,orders){
 const p=ensureProduction(s),stock={raw:Math.floor(p.raw),chilled:Math.floor(p.cooled),certified:Math.floor(s.milk)},used={raw:0,chilled:0,certified:0};
 // Allocate most restrictive grades first: changing route order must not waste
 // tested milk needed by a later customer. Physical route is independent.
 for(const o of [...orders].sort((a,b)=>grades.indexOf(b.grade)-grades.indexOf(a.grade))){let left=o.milk;const keys=grades.slice(grades.indexOf(o.grade));for(const g of keys){const take=Math.min(left,stock[g]);stock[g]-=take;used[g]+=take;left-=take;}if(left>0)return null;}
 return used;
}
export function quoteDispatch(s,ids,now=Date.now()){
 const bad=reason=>({ready:false,reason,ids:Array.isArray(ids)?ids.filter(slotId):[]});
 if(!dispatchUnlocked(s))return bad('Нужны 2 коровы и охладитель после обучения');
 if(!idsOk(ids))return bad('Выбери 2–3 разных заказа');if(activeBoardPickup(s,now))return bad('Покупатель забирает молоко — дождись отъезда');
 const r=record(s);if(r.pending)return bad('Молоковоз уже в пути; сначала получи оплату');
 const offers=dispatchOffers(s,now),orders=ids.map(i=>offers[i]);
 if(orders.some(o=>!o||o.training||o.done||o.limit||o.lock||o.wait))return bad('Один из заказов больше недоступен');
 if(dailyOrderStatus(s,now).remaining<ids.length)return bad('Недостаточно дневных поставок');
 const milk=orders.reduce((sum,o)=>sum+o.milk,0),capacity=dispatchCapacity(s);
 if(milk>capacity)return bad('Партия превышает вместимость молоковоза');
 const stock=allocate(s,orders);if(!stock)return bad('Недостаточно молока нужного качества для всех заказов');
 const km=distance(s,ids),optimalKm=Math.min(...perms(ids).map(a=>distance(s,a))),ratio=optimalKm/Math.max(1,km),efficient=ratio>=.97;
 const base=orders.reduce((sum,o)=>sum+o.reward,0),demand=dispatchDemand(s,now);
 const demandBonus=Math.round(orders.reduce((sum,o)=>sum+(o.grade===demand.grade?o.reward*demand.bonus:0),0));
 const loyaltyBonus=Math.round(orders.reduce((sum,o)=>sum+o.reward*o.loyalty*.025,0));
 // Route efficiency matters: good paths earn up to 8%, distant zigzags 0%.
 const routeBonus=Math.round(base*(Math.max(0,Math.min(.08,(ratio-.65)*.08/.35))+managementScenarioBonus(s,'logistics')+strategyBonus(s,'route')));
 const duration=Math.min(90,Math.max(15,Math.round((9+km*1.25+ids.length*3)*managementTime(s,'dispatch')*strategyTime(s,'dispatch'))));
 return {ready:true,ids:[...ids],orders:orders.map(o=>({id:o.id,name:o.name,grade:o.grade,milk:o.milk,x:o.x,y:o.y})),stock,milk,capacity,km,optimalKm,efficient,base,demandBonus,loyaltyBonus,routeBonus,reward:base+demandBonus+loyaltyBonus+routeBonus,duration,rep:orders.reduce((x,o)=>x+o.rep,0),origin:depot};
}
export function startDispatch(s,ids,now=Date.now()){
 const q=quoteDispatch(s,ids,now);if(!q.ready)return false;
 const r=record(s),p=ensureProduction(s),day=orderDay(now),entries=s.network.boards[cityKey(s)];
 // Quote is complete before mutation; all selections validated as a unit.
 p.raw-=q.stock.raw;p.cooled-=q.stock.chilled;s.milk-=q.stock.certified;
 for(const id of ids){const e=entries[id];if(e.doneDay!==null&&e.doneDay!==day)e.round++;e.doneDay=day;e.until=0;}
 r.pending={ids:[...ids],day,departure:now,arrival:now+q.duration*1000,reward:q.reward,milk:q.milk,km:q.km,efficient:q.efficient,rep:q.rep,contractStart:r.contract&&!r.contract.done&&day>=r.contract.start&&day<=r.contract.end?r.contract.start:0};
 recordCommand('startDispatch',[[...ids]]);
 return r.pending;
}
export function activeDispatch(s,now=Date.now()){
 const r=record(s),p=r.pending;if(!p)return null;
 return {...p,progress:Math.max(0,Math.min(1,(now-p.departure)/Math.max(1,p.arrival-p.departure))),ready:now>=p.arrival,stops:[depot,...p.ids.map(i=>point(s,i)),depot]};
}
export function cooperativeStatus(s,now=Date.now()){
 const r=record(s),day=orderDay(now),c=r.contract;
 if(!c||day>c.end)return {active:false,available:dispatchUnlocked(s)&&!r.pending};
 return {...c,active:!c.done,available:false,progress:c.days.length,goal:3,partner:customerLabels[c.slot]};
}
export function acceptCooperative(s,slot,now=Date.now()){
 if(!dispatchUnlocked(s)||!slotId(slot)||!cooperativeStatus(s,now).available)return false;
 const o=dispatchOffers(s,now)[slot];if(!o||o.lock||o.training)return false;
 const r=record(s),day=orderDay(now);r.contract={slot,start:day,end:day+6,days:[],bonus:Math.max(1,Math.ceil(o.reward*.35)),done:false};
 recordCommand('acceptCooperative',[slot]);return true;
}
export function claimDispatch(s,now=Date.now()){
 const r=record(s),p=r.pending;if(!p||now<p.arrival)return 0;
 // Remove before credit. One authoritative route cannot be replayed.
 r.pending=null;r.routes++;r.litres+=p.milk;r.distance+=p.km;
 for(const id of p.ids)r.partners[id]=Math.min(1e6,r.partners[id]+1);
 let contractBonus=0;
 const c=r.contract;if(c&&!c.done&&c.start===p.contractStart&&p.day>=c.start&&p.day<=c.end&&p.ids.includes(c.slot)&&!c.days.includes(p.day)){
  c.days.push(p.day);if(c.days.length>=3){c.done=true;contractBonus=c.bonus;}
 }
 const reward=p.reward+contractBonus;s.money+=reward;s.earned+=reward;s.orders+=p.ids.length;addXP(s,6*p.ids.length+p.rep+(p.efficient?2:0));if(s.campaign)s.campaign.rep+=p.rep+(contractBonus?2:0);
 recordCommand('claimDispatch',[]);return reward;
}
export function dispatchSummary(s,now=Date.now()){
 const r=record(s);return {unlocked:dispatchUnlocked(s),capacity:dispatchCapacity(s),routes:r.routes,litres:r.litres,distance:r.distance,partners:[...r.partners],demand:dispatchDemand(s,now),contract:cooperativeStatus(s,now),active:activeDispatch(s,now)};
}
