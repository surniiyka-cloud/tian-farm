import {managementTankCapacity} from './farm-management.mjs?v=2421';
import {trainingDelivery} from './tutorial-core.mjs?v=2415';
import {recordCommand} from './command-capture.mjs?v=241';
import {localBonus} from './regional-perks.mjs?v=2421';
import {bookBonuses} from './catalog.mjs?v=2421';
import {cityIndex} from './farm-rules.mjs?v=2421';
import {addXP} from './farm-play.mjs?v=2421';
import {saleQuote} from './economy.mjs?v=2421';
import {ensureProduction} from './production.mjs?v=2421';
const slots=[
 {grade:'raw',amount:12,customer:'Кафе',names:['Кофейня «Утро»','Пекарня «Колос»','Кафе «Ваниль»']},
 {grade:'raw',amount:18,customer:'Пекарня',names:['Пекарня «Хлебный дом»','Кондитерская «Сладко»','Пекарня «Булочка»']},
 {grade:'raw',amount:28,customer:'Магазин',names:['Лавка «Фермерская»','Молочная лавка','Семейный магазин']},
 {grade:'chilled',amount:24,customer:'Сыроварня',names:['Сыроварня «Луговая»','Сырный двор','Молочный завод']},
 {grade:'chilled',amount:36,customer:'Кондитерская',names:['Кондитерская «Молочная»','Фабрика десертов','Кремовая мастерская']},
 {grade:'certified',amount:30,customer:'Контракт ТИАН',names:['Премиальная сыроварня','Премиальная молочная','Контракт высокого качества']},
];
export const grades={raw:'Любое молоко',chilled:'Охлаждённое',certified:'После анализа'};
const cleanInt=(v,max)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
export const ORDER_LIMIT=6;
export const orderDay=(now=Date.now())=>Math.floor((now+3*3600000)/86400000);
export const nextOrderDay=(now=Date.now())=>(orderDay(now)+1)*86400000-3*3600000;
const dayValue=v=>Number.isSafeInteger(v)?v:null;
// Board entries are the source of truth for each city's daily quota. Legacy
// saves already contain doneDay per slot, so the former global counter is
// intentionally ignored rather than attributed to the wrong city.
export function dailyOrderStatus(s,now=Date.now()){
 const day=orderDay(now),used=state(s).filter(entry=>entry.doneDay===day).length;
 return {day,used,remaining:ORDER_LIMIT-used,next:nextOrderDay(now)};
}
export function cleanBoard(raw){return Array.from({length:6},(_,i)=>({round:cleanInt(raw?.[i]?.round,1000000),until:cleanInt(raw?.[i]?.until,1e15),doneDay:dayValue(raw?.[i]?.doneDay)}));}
function state(s){const n=s.network;if(!n)return cleanBoard();n.boards??={};n.boards[n.active]??=cleanBoard();return n.boards[n.active];}
// Fictional local customers, inspired by each region; not actual businesses.
const localNames=[
 ['Вятка','Лесной край','Вятский двор'],['Казанский двор','Булгар','Сююмбике'],['Агидель','Башкирский мёд','Уфимский край'],['Кама','Парма','Пермский двор'],['Исеть','Уральский камень','Горный край'],
 ['Обь','Сибирский двор','Академгородок'],['Алтай','Горный мёд','Барнаульский двор'],['Енисей','Красный яр','Таёжный край'],['Сура','Пензенский двор','Сурские луга'],['Волжский берег','Мамаев край','Степной двор'],
 ['Кавказ','Ставропольские луга','Предгорье'],['Кубань','Южный двор','Кубанские поля'],['Дон','Тихий Дон','Донской двор'],['Черноземье','Воронежский край','Донские луга'],['Брянский лес','Десна','Лесной двор'],
 ['Золотое кольцо','Клязьма','Владимирский двор'],['Стрелка','Ока','Нижегородский двор'],['Северные луга','Вологда','Белый лён'],['Нева','Северный двор','Балтийский берег'],['Столица','Москва-река','Московский двор']
];
const localTypes=['Кофейня','Пекарня','Лавка','Сыроварня','Кондитерская','Молочный контракт'];
const mod=(n,d)=>((n%d)+d)%d;
export function boardOrders(s,now=Date.now()){
 const q=saleQuote(s),board=state(s),daily=dailyOrderStatus(s,now),region=cityIndex(s),trainingSlot=trainingDelivery(s)?[0,1,2].find(i=>board[i]?.doneDay!==daily.day):-1;
 return slots.map((slot,i)=>{const entry=board[i]||{},done=entry.doneDay===daily.day,limit=daily.remaining===0,round=(entry.round||0)+(entry.doneDay!==null&&entry.doneDay!==undefined&&entry.doneDay!==daily.day?1:0),until=entry.until||0;
   const training=i===trainingSlot,variant=mod(daily.day+round,3),milk=training?5:Math.min(managementTankCapacity(s),slot.amount+Math.min(57,region*3)+variant*3+(region?mod(region*(i+1),5):0));
   const name=training?'Учебная поставка':region===0?slot.names[variant]:localTypes[i]+' «'+localNames[region][mod(variant+i,3)]+'»';
   const lock=slot.grade==='chilled'&&s.levels.cooler<1?'Нужен охладитель':slot.grade==='certified'&&s.levels.lab<1?'Нужна лаборатория':slot.grade==='certified'&&s.rulesRevision===3&&q.items.certified<1&&ensureProduction(s).tests<1?'Нужны тесты 4Sensor':'';
   const available=slot.grade==='raw'?q.total:slot.grade==='chilled'?q.items.chilled+q.items.certified:q.items.certified;
   const modern=s.rulesRevision===3;
   const unit=slot.grade==='raw'?q.prices.raw*(modern?1.35:1.55):slot.grade==='chilled'?q.prices.chilled*(modern?1.25:1.35):q.prices.certified*(modern?1.35:1.5);
   return {id:i,name,customer:training?'Стартовая поддержка':slot.customer,grade:slot.grade,milk,training,reward:training?100:Math.ceil(milk*unit*(1+bookBonuses(s).orders+localBonus(s,'orders')+(slot.grade==='raw'?bookBonuses(s).rawOrders:0))*(s.rulesRevision===3?1+cityIndex(s)*.015:1)),rep:slot.grade==='certified'?2:1,available,lock,done,limit,wait:done||limit||training?0:Math.max(0,Math.ceil((until-now)/1000)),ready:!done&&!limit&&!lock&&(training||until<=now)&&available>=milk};
 });
}
export function fulfillBoard(s,id,now=Date.now()){recordCommand('fulfillBoard',[id]);
 const o=boardOrders(s,now).find(o=>o.id===id);if(!o?.ready)return 0;const p=ensureProduction(s),q=saleQuote(s);let remaining=o.milk;
 const keys=o.grade==='raw'?['raw','chilled','certified']:o.grade==='chilled'?['chilled','certified']:['certified'];
 for(const k of keys){const take=Math.min(remaining,q.items[k]);if(k==='raw')p.raw-=take;else if(k==='chilled')p.cooled-=take;else s.milk-=take;remaining-=take;}
 if(remaining>0)throw Error('Insufficient milk');s.money+=o.reward;s.earned+=o.reward;s.orders++;addXP(s,6+o.rep);if(s.campaign)s.campaign.rep+=o.rep;
 const daily=dailyOrderStatus(s,now),e=state(s)[id];if(e.doneDay!==null&&e.doneDay!==daily.day)e.round++;e.doneDay=daily.day;e.until=0;return o.reward;
}
export function discardBoard(s,id,now=Date.now()){recordCommand('discardBoard',[id]);
 const o=boardOrders(s,now).find(o=>o.id===id);if(!o||o.training||o.lock||o.wait||o.done||o.limit)return false;const e=state(s)[id];const day=orderDay(now);if(e.doneDay!==null&&e.doneDay!==day){e.round++;e.doneDay=null;}e.round++;e.until=Math.min(nextOrderDay(now),now+Math.round(45000*(1-bookBonuses(s).orderRefresh)));return true;
}
