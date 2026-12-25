import {managementTankCapacity} from './farm-management.mjs?v=2421';
import {recordCommand} from './command-capture.mjs?v=241';
import {tutorialStep} from './tutorial-core.mjs?v=2415';
import {cityIndex} from './farm-rules.mjs?v=2421';
import {bookBonuses} from './catalog.mjs?v=2421';
import {saleQuote} from './economy.mjs?v=2421';
import {ensureProduction,hasSensorTests,productionSize,milkingTime,coolingTime,labDuration,labCapacity} from './production.mjs?v=2421';
import {addXP} from './farm-play.mjs?v=2421';
import {localBonus} from './regional-perks.mjs?v=2421';
import {orderDay,nextOrderDay} from './order-board.mjs?v=2421';
const int=(n,max=1e6)=>Number.isSafeInteger(n)?Math.min(max,Math.max(0,n)):0;
export function cleanSpecial(raw){
 const contracts={},events={},offers={};
 for(const [id,v] of Object.entries(raw?.contracts||{}))if(/^[a-z]{3,15}$/.test(id)&&Number.isSafeInteger(v))contracts[id]=int(v);
 for(const [key,v] of Object.entries(raw?.events||{}))if(/^20\d\d-(new-year|spring|may|harvest)$/.test(key)&&v&&typeof v==='object')events[key]={day:int(v.day),count:int(v.count,40)};
 for(const [id,v] of Object.entries(raw?.offers||{})){
  if(!/^[a-z]{3,15}$/.test(id)||!v||!['waiting','active','done','expired'].includes(v.status)||!Number.isSafeInteger(v.day)||!Number.isSafeInteger(v.arrival))continue;
  const r={day:int(v.day),arrival:int(v.arrival,1e15),status:v.status,scheduledAfterUnlock:!!v.scheduledAfterUnlock};
  if(v.status!=='waiting'){if(!['raw','chilled','certified'].includes(v.grade)||!Number.isFinite(v.milk)||v.milk<1||!Number.isFinite(v.reward)||v.reward<1||!Number.isSafeInteger(v.deadline))continue;Object.assign(r,{grade:v.grade,milk:int(v.milk,1e6),reward:int(v.reward,1e14),name:String(v.name||'Местный партнёр').slice(0,100),started:int(v.started,1e15),deadline:int(v.deadline,1e15)});}
  offers[id]=r;
 }
 return {version:3,contracts,events,offers};
}
export function ensureSpecial(s){if(!s.special)s.special=cleanSpecial();s.special.offers??={};return s.special;}
export function festival(now=Date.now()){
 const d=new Date(now+3*3600000),m=d.getUTCMonth()+1,day=d.getUTCDate(),y=d.getUTCFullYear();
 if(m===12&&day>=15||m===1&&day<=14)return{key:(m===1?y-1:y)+'-new-year',kind:'new-year',name:'Дед Мороз',title:'Подарки для фермы',end:'14 января',icon:'🎁'};
 if(m===3&&day<=10)return{key:y+'-spring',kind:'spring',name:'Весенняя ярмарка',title:'Весенние корзины',end:'10 марта',icon:'🌷'};
 if(m===5&&day<=9)return{key:y+'-may',kind:'may',name:'Майская ярмарка',title:'Праздничные корзины',end:'9 мая',icon:'🌼'};
 if(m===9&&day>=15||m===10&&day<=15)return{key:y+'-harvest',kind:'harvest',name:'Праздник урожая',title:'Осенние корзины',end:'15 октября',icon:'🍂'};
 return null;
}
export function festivalOrder(s,now=Date.now()){
 const f=festival(now);if(!f||s.rulesRevision!==3||s.levels.cow<1)return null;
 const store=ensureSpecial(s),day=orderDay(now),record=store.events[f.key]||{day:0,count:0},q=saleQuote(s),index=cityIndex(s);
 const milk=15+index*3+Math.min(15,Math.floor(s.levels.cow/3)*3),done=record.day>=day,count=record.count;
 const base=Math.ceil(milk*q.prices.raw*1.65),gift=Math.ceil((20+index*12)*(1+Math.min(count,7)*.05));
 return {...f,milk,available:q.total,done,count,gift,reward:base+gift,ready:!done&&q.total>=milk,goal:count<3?3:count<7?7:7,next:nextOrderDay(now)};
}
// A visitor is offered only after the farm is established and a new waiting period. The shipment
// grade, quantity, pay and countdown are frozen on arrival, independent by city.
export function planContract(s,now=Date.now()){
 const index=cityIndex(s),day=orderDay(now),q=saleQuote(s),p=ensureProduction(s),l=s.levels,yieldSize=Math.max(1,productionSize(s)),capacity=managementTankCapacity(s);
 const canCheck=l.lab>0&&l.cooler>0&&l.cow>=2&&(hasSensorTests(s)||q.items.certified>=5);
 const grade=canCheck&&index%3!==1?'certified':l.cooler>0?'chilled':'raw';
 const target=Math.min(capacity*.35,yieldSize*(2+(day+index)%2),80+index*32,grade==='certified'?Math.min(2*labCapacity(s),q.items.certified+p.tests*labCapacity(s)):Infinity);
 const milk=Math.max(5,Math.floor(target/5)*5);
 const available=grade==='raw'?q.total:grade==='chilled'?q.items.chilled+q.items.certified:q.items.certified;
 const convertible=grade==='raw'?0:grade==='chilled'?p.raw+p.cooling:p.raw+p.cooling+p.cooled+(p.lab?.litres||0);
 const cycles=Math.ceil(Math.max(0,milk-available-convertible)/yieldSize);
 const cycle=p.auto?Math.max(5,milkingTime(s)-5):milkingTime(s);
 const process=grade==='raw'?0:coolingTime(s)*Math.ceil(milk/Math.max(1,yieldSize))+(grade==='certified'?labDuration(s)*Math.ceil(milk/labCapacity(s))*4:0);
 // At least three minutes for a simple delivery, five for cooling, seven for
 // checked milk. Includes collection, replenishment and manual-analysis margin.
 const floor=grade==='raw'?180:grade==='chilled'?300:420;
 const duration=Math.min(900,Math.max(floor,Math.ceil(90+cycles*cycle*2.5+process*2.5)));
 const names={raw:['Семейная пекарня','Кафе «Молочное утро»','Кондитерская «Сливки»'],chilled:['Сыроварня «Ремесло»','Кондитерская «Сливки»','Молочный комбинат'],certified:['Премиальная сыроварня','Молочный завод «Премиум»','Молочный комбинат «Отборный»']};
 const reward=Math.ceil(milk*q.prices[grade]*2*(1+bookBonuses(s).orders+localBonus(s,'contract')+localBonus(s,'orders')));
 return {grade,milk,name:names[grade][(day+index)%3],reward,started:now,deadline:now+duration*1000};
}
// A business customer is a mid-game feature, not part of the starter tutorial.
export function contractUnlocked(s){
 if(s.rulesRevision!==3||s.levels.cow<1)return false;
 if(s.network?.previewReady)return true;
 const l=s.levels,id=s.network?.active||'kirov';
 return !tutorialStep(s)&&l.cow>=3&&l.barn>=1&&l.milker>=1&&l.cooler>=1&&(s.network?.orders?.[id]||0)>=3;
}
export function contractArrivalDelay(s,day){
 return s.network?.previewReady?6500:180000+((day*131+cityIndex(s)*149)%120000);
}
export function contractOrder(s,now=Date.now(),{activate=true}={}){
 const id=s.network?.active||'kirov',day=orderDay(now),store=ensureSpecial(s);let o=store.offers[id];
 if(!contractUnlocked(s)){if(o&&['waiting','active'].includes(o.status))delete store.offers[id];return null;}
 // Legacy starter offers that were not yet activated must wait from the new unlock.
 if(o?.status==='waiting'&&!o.scheduledAfterUnlock&&!s.network?.previewReady){delete store.offers[id];o=null;}
 if(o?.status==='active'&&now>=o.deadline)o.status='expired';
 if(!o||o.day<day&&o.status!=='active'){
  if(!activate||store.contracts[id]>=day)return null;
  const delay=contractArrivalDelay(s,day);
  o=store.offers[id]={day,arrival:now+delay,status:'waiting',scheduledAfterUnlock:true};
 }
 if(o.status==='waiting'){
  if(!activate||now<o.arrival)return null;
  Object.assign(o,planContract(s,now),{status:'active'});
 }
 const q=saleQuote(s),available=o.grade==='raw'?q.total:o.grade==='chilled'?q.items.chilled+q.items.certified:q.items.certified;
 return {...o,id:id+':'+o.day,available,done:o.status==='done',expired:o.status==='expired',ready:o.status==='active'&&now<o.deadline&&available>=o.milk,next:o.deadline};
}
function deliver(s,o,keys){
 const p=ensureProduction(s),q=saleQuote(s);let left=o.milk;
 for(const k of keys){const take=Math.min(left,q.items[k]);if(k==='raw')p.raw-=take;else if(k==='chilled')p.cooled-=take;else s.milk-=take;left-=take;}
 if(left>0)throw Error('Insufficient inventory for special delivery');
 s.money+=o.reward;s.earned+=o.reward;s.orders++;addXP(s,10);if(s.campaign)s.campaign.rep+=2;
}
export function fulfillFestival(s,now=Date.now()){recordCommand('fulfillFestival',[]);
 const o=festivalOrder(s,now);if(!o?.ready)return null;
 deliver(s,o,['raw','chilled','certified']);const count=o.count+1;ensureSpecial(s).events[o.key]={day:orderDay(now),count};
 const bonus=count===3?Math.ceil(o.gift*3):count===7?Math.ceil(o.gift*7):0;
 if(bonus){s.money+=bonus;s.earned+=bonus;}return{reward:o.reward+bonus,count,bonus};
}
export function fulfillContract(s,now=Date.now()){recordCommand('fulfillContract',[]);
 const o=contractOrder(s,now,{activate:false});if(!o?.ready)return 0;
 const keys=o.grade==='raw'?['raw','chilled','certified']:o.grade==='certified'?['certified']:['chilled','certified'];
 deliver(s,o,keys);const id=s.network?.active||'kirov',store=ensureSpecial(s);store.offers[id].status='done';store.contracts[id]=o.day;return o.reward;
}
