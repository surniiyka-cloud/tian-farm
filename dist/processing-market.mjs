// Dairy workshop and local market: deterministic, per-city, server replayable.
// All recipes, times and price figures are fictional gameplay (not food instructions).
import {recordCommand} from './command-capture.mjs?v=241';
import {tutorialStep} from './tutorial-core.mjs?v=2500';
import {ensureProduction} from './production.mjs?v=2500';
import {marketUnitPrices,territoryBonus} from './economy.mjs?v=2500';
import {bookBonuses} from './catalog.mjs?v=2421';
import {recordCityRevenue} from './network.mjs?v=2500';

const CITY_IDS=['kirov','kazan','ufa','perm','ekb','novosibirsk','barnaul','krasnoyarsk','penza','volgograd','stavropol','krasnodar','rostov','voronezh','bryansk','vladimir','nizhny','vologda','spb','moscow'];
const idSet=new Set(CITY_IDS),cityId=s=>idSet.has(s.network?.active)?s.network.active:'kirov';
const cityNumber=s=>CITY_IDS.indexOf(cityId(s));
const bounded=(v,max)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
export const PROCESS_STOCK_LIMIT=24;
export const recipes=Object.freeze([
 Object.freeze({id:'yogurt',label:'Йогурт',grade:'chilled',milk:12,units:4,unit:'уп.',seconds:35,stage:1,baseBonus:128,description:'Первая линия принимает охлаждённое или проверенное молоко.'}),
 Object.freeze({id:'butter',label:'Сливочное масло',grade:'chilled',milk:24,units:3,unit:'уп.',seconds:65,stage:2,baseBonus:140,description:'Новая линия принимает охлаждённое или проверенное молоко; больше объём — выше ценность партии.'}),
 Object.freeze({id:'cheese',label:'Сыр',grade:'certified',milk:18,units:3,unit:'уп.',seconds:100,stage:3,baseBonus:155,description:'Премиальная линия принимает только молоко после игрового 4Sensor-анализа.'})
]);
const recipeMap=new Map(recipes.map(r=>[r.id,r]));
const goods=Object.freeze([
 Object.freeze({id:'raw',label:'Свежее молоко',unit:'л',daily:42,stage:1,kind:'milk'}),
 Object.freeze({id:'chilled',label:'Охлаждённое молоко',unit:'л',daily:36,stage:1,kind:'milk'}),
 Object.freeze({id:'certified',label:'Молоко после анализа',unit:'л',daily:24,stage:3,kind:'milk'}),
 Object.freeze({id:'yogurt',label:'Йогурт',unit:'уп.',daily:16,stage:1,kind:'product'}),
 Object.freeze({id:'butter',label:'Сливочное масло',unit:'уп.',daily:9,stage:2,kind:'product'}),
 Object.freeze({id:'cheese',label:'Сыр',unit:'уп.',daily:9,stage:3,kind:'product'})
]);
const goodsMap=new Map(goods.map(q=>[q.id,q]));
const emptyStock=()=>Object.fromEntries(recipes.map(r=>[r.id,{count:0,basis:0}]));
const blank=()=>({job:null,stock:emptyStock(),market:{day:-1,sold:{}},batches:0,unitsSold:0,revenue:0});
const stamp=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e15?n:0;
// A row contains only bounded, validated data. Old saves have no processing field.
export function cleanProcessing(raw){
 const cities={};
 for(const id of CITY_IDS){
  const old=raw?.cities?.[id];if(!old||typeof old!=='object')continue;
  const r=blank();
  for(const p of recipes){const q=old.stock?.[p.id],count=bounded(q?.count,PROCESS_STOCK_LIMIT),basis=bounded(q?.basis,1e9);r.stock[p.id]={count,basis:count?basis:0};}
  const job=old.job,p=recipeMap.get(job?.id),started=stamp(job?.started),finish=stamp(job?.finish),base=bounded(job?.basis,1e8);
  if(p&&finish>started&&finish-started===p.seconds*1000&&base>0&&r.stock[p.id].count+p.units<=PROCESS_STOCK_LIMIT)r.job={id:p.id,started,finish,basis:base,milk:p.milk,units:p.units};
  const day=old.market?.day;if(Number.isInteger(day)&&day>=0&&day<1000000){r.market.day=day;for(const p of goods){r.market.sold[p.id]=bounded(old.market.sold?.[p.id],p.daily);}}
  r.batches=bounded(old.batches,1e7);r.unitsSold=bounded(old.unitsSold,1e8);r.revenue=bounded(old.revenue,1e14);cities[id]=r;
 }
 return {version:1,cities};
}
export function ensureProcessing(s){if(!s.processing||s.processing.version!==1)s.processing=cleanProcessing(s.processing);s.processing.cities??={};return s.processing;}
function readRow(s){return s.processing?.cities?.[cityId(s)]||blank();}
function writeRow(s){return ensureProcessing(s).cities[cityId(s)]??=blank();}
export function processingStage(s){
 const l=s.levels||{};
 if(s.rulesRevision!==3||tutorialStep(s)||!(l.cow>=1&&l.barn>=1&&l.cooler>=1))return 0;
 return l.cooler>=2&&l.lab>=1?3:l.cooler>=2?2:1;
}
const requirement=r=>r.stage===1?'Заверши обучение и купи охладитель':r.stage===2?'Улучши охладитель до 2 уровня':'Купи лабораторию и улучши охладитель до 2 уровня';
const gradeNames={raw:'свежее',chilled:'охлаждённого или проверенного',certified:'проверенного'};
const gradeStock=(s,k)=>{const p=ensureProduction(s);return Math.max(0,Math.floor(k==='raw'?p.raw:k==='chilled'?p.cooled:s.milk));};
function consumeGrade(s,k,n){const p=ensureProduction(s);if(k==='raw')p.raw-=n;else if(k==='chilled')p.cooled-=n;else s.milk-=n;}
function gradePrice(s,k){
 const prices=marketUnitPrices(s),b=bookBonuses(s),quality=k==='certified'?b.premium:k==='raw'?b.raw:b.chilled;
 return Math.max(.01,prices[k]*(1+quality)*(1+b.sale+territoryBonus(s)));
}
// A checked batch is still eligible for lower-grade dairy products; prefer chilled
// stock first so the more valuable checked milk is not consumed unnecessarily.
function batchInput(s,p){
 const chilled=p.grade==='chilled'?Math.min(p.milk,gradeStock(s,'chilled')):0,certified=Math.min(p.milk-chilled,gradeStock(s,'certified')),available=p.grade==='chilled'?gradeStock(s,'chilled')+gradeStock(s,'certified'):gradeStock(s,'certified');
 const missing=p.milk-chilled-certified,value=gradePrice(s,'chilled')*chilled+gradePrice(s,'certified')*certified+gradePrice(s,p.grade)*missing;
 return {available,chilled,certified,value,basis:Math.max(1,Math.floor(value*p.baseBonus/100))};
}
function batchBase(s,p){return batchInput(s,p).basis;}
const DAY=86400000,OFFSET=3*3600000;
export const localMarketDay=(now=Date.now())=>Math.floor((now+OFFSET)/DAY);
const nextDay=now=>(localMarketDay(now)+1)*DAY-OFFSET;
function mix(n){n|=0;n^=n>>>16;n=Math.imul(n,0x7feb352d);n^=n>>>15;n=Math.imul(n,0x846ca68b);return (n^(n>>>16))>>>0;}
export function marketIndex(city,day){
 const c=typeof city==='number'?city:Math.max(0,CITY_IDS.indexOf(city)),seed=mix(day*101+c*7919),featured=[seed%3,3+((seed>>>8)%3)];
 const ratios=[88,94,100,106,112];
 return Object.fromEntries(goods.map((g,i)=>[g.id,featured.includes(i)?118+mix(seed+i*313)%8:ratios[mix(seed+i*313)%ratios.length]]));
}
function dailySold(r,id,now){return r.market?.day===localMarketDay(now)?bounded(r.market.sold?.[id],goodsMap.get(id)?.daily||0):0;}
function quoteItem(s,g,now,r=readRow(s)){
 const factors=marketIndex(cityNumber(s),localMarketDay(now)),factor=factors[g.id],stage=processingStage(s),available=g.kind==='milk'?gradeStock(s,g.id):r.stock[g.id].count,used=dailySold(r,g.id,now),remaining=g.daily-used,unlocked=stage>=g.stage;
 // One tap sells only what really exists and fits the city's remaining daily demand.
 const amount=unlocked?Math.min(available,remaining):0,base=g.kind==='milk'?gradePrice(s,g.id)*amount:available?Math.floor(r.stock[g.id].basis*amount/available):0;
 const reward=Math.max(0,Math.floor(base*factor/100));
 const unitPrice=g.kind==='milk'?gradePrice(s,g.id)*factor/100:available?r.stock[g.id].basis/available*factor/100:batchBase(s,recipeMap.get(g.id))/recipeMap.get(g.id).units*factor/100;
 return {...g,unlocked,factor,percent:factor-100,available,used,remaining,amount,base,reward,unitPrice:Math.floor(unitPrice*100)/100,reason:!unlocked?'Новая линия ещё закрыта':!remaining?'Спрос на сегодня исчерпан':!amount?'Нет товара на складе':reward<1?'Накопи ещё товар':''};
}
export function localMarketStatus(s,now=Date.now()){
 const row=readRow(s),stage=processingStage(s),items=goods.map(g=>quoteItem(s,g,now,row)).filter(q=>q.unlocked);
 return {unlocked:stage>0,stage,day:localMarketDay(now),next:nextDay(now),items,featured:items.filter(i=>i.factor>=118),revenue:row.revenue};
}
export function processingStatus(s,now=Date.now()){
 const row=readRow(s),stage=processingStage(s),quotes=marketIndex(cityNumber(s),localMarketDay(now)),job=row.job?{...row.job,ready:now>=row.job.finish,progress:Math.max(0,Math.min(1,(now-row.job.started)/(row.job.finish-row.job.started))),secondsLeft:Math.max(0,Math.ceil((row.job.finish-now)/1000))}:null;
 const options=recipes.map(p=>{
  const unlocked=stage>=p.stage,plan=batchInput(s,p),available=plan.available,stock=row.stock[p.id].count,base=plan.basis,cash=Math.floor(base*quotes[p.id]/100),input=Math.ceil(plan.value);
  let reason=!unlocked?requirement(p):job?'Сначала забери текущую партию':stock+p.units>PROCESS_STOCK_LIMIT?'Склад заполнен — продай готовую продукцию':available<p.milk?'Нужно ещё '+(p.milk-available)+' л '+gradeNames[p.grade]+' молока':'';
  return {...p,unlocked,available,stock,ready:!reason,reason,base,input,estimatedRevenue:cash,estimatedProfit:cash-input,marketFactor:quotes[p.id]};
 });
 return {unlocked:stage>0,stage,job,stock:row.stock,recipes:options,batches:row.batches,unitsSold:row.unitsSold};
}
export function startProcessing(s,id,now=Date.now()){
 if(!Number.isSafeInteger(now)||now<0||now>1e15)return false;
 const p=recipeMap.get(id);if(!p||processingStage(s)<p.stage)return false;
 const r=readRow(s),plan=batchInput(s,p);if(r.job||r.stock[id].count+p.units>PROCESS_STOCK_LIMIT||plan.available<p.milk)return false;
 if(plan.chilled)consumeGrade(s,'chilled',plan.chilled);if(plan.certified)consumeGrade(s,'certified',plan.certified);writeRow(s).job={id,started:now,finish:now+p.seconds*1000,basis:plan.basis,milk:p.milk,units:p.units};
 recordCommand('startProcessing',[id]);return true;
}
export function collectProcessing(s,now=Date.now()){
 if(!Number.isSafeInteger(now)||now<0||now>1e15||!processingStage(s))return false;
 const old=readRow(s),j=old.job;if(!j||now<j.finish||old.stock[j.id].count+j.units>PROCESS_STOCK_LIMIT)return false;
 const row=writeRow(s),q=row.stock[j.id];q.count+=j.units;q.basis+=j.basis;row.job=null;row.batches=Math.min(1e7,row.batches+1);
 recordCommand('collectProcessing',[]);return {id:j.id,units:j.units};
}
export function sellLocalMarket(s,id,now=Date.now()){
 if(!Number.isSafeInteger(now)||now<0||now>1e15)return 0;
 const g=goodsMap.get(id);if(!g||processingStage(s)<g.stage)return 0;
 const q=quoteItem(s,g,now);if(q.amount<1||q.reward<1)return 0;
 const row=writeRow(s);
 if(g.kind==='milk')consumeGrade(s,id,q.amount);
 else{const stock=row.stock[id];stock.count-=q.amount;stock.basis=Math.max(0,stock.basis-q.base);if(!stock.count)stock.basis=0;}
 if(row.market.day!==localMarketDay(now))row.market={day:localMarketDay(now),sold:{}};
 row.market.sold[id]=(row.market.sold[id]||0)+q.amount;
 row.unitsSold=Math.min(1e8,row.unitsSold+q.amount);row.revenue=Math.min(1e14,row.revenue+q.reward);
 s.money+=q.reward;s.earned+=q.reward;recordCityRevenue(s,q.reward);
 recordCommand('sellLocalMarket',[id]);return q.reward;
}
