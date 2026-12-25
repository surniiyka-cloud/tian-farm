import {recordCommand} from './command-capture.mjs?v=241';
import {tutorialStep} from './tutorial-core.mjs?v=2500';
import {cityIndex} from './farm-rules.mjs?v=2421';
import {productById,bookBonuses} from './catalog.mjs?v=2421';
import {saleQuote,territoryBonus} from './economy.mjs?v=2500';
import {ensureProduction,productionSize} from './production.mjs?v=2500';
import {managementTankCapacity} from './farm-management.mjs?v=2500';
import {orderDay,nextOrderDay} from './order-board.mjs?v=2500';
import {addXP} from './farm-play.mjs?v=2421';

const integer=(n,max=1e15)=>Number.isFinite(n)?Math.min(max,Math.max(0,Math.floor(n))):0;
const city=s=>s.network?.active||'kirov';
const cityKey=id=>typeof id==='string'&&/^[a-z]{3,15}$/.test(id);
const hash=id=>String(id).split('').reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,2166136261);
const SITUATIONS=[
 {id:'care',title:'Гости на ферме',story:'Соседнее хозяйство просит устроить показ ухода за стадом. Выбери, что сегодня важнее: запасы для своих бурёнок или репутация хозяйства.',product:'kb-718d7ccdfd25',demo:'Показать поилку',service:'Пополнить запасы к визиту',grade:'any',kind:'care'},
 {id:'herd',title:'День учёта стада',story:'На районной встрече обсуждают организацию работы с бурёнками. Можно подготовить ферму к следующему надою, поделиться молоком или показать маркировку.',product:'marker',demo:'Показать маркер ANKAR',service:'Ускорить подготовку к дойке',grade:'any',kind:'milking'},
 {id:'cold',title:'Открытая смена молочного цеха',story:'Молочный кооператив приглашает показать, как организован холодный цех. Реши: помочь продукцией, ускорить рабочую партию или представить прибор.',product:'kb-d46b5f155d79',demo:'Показать термометр ANKAR',service:'Ускорить текущую партию',grade:'chilled',kind:'cooling'}
];
const situationById=id=>SITUATIONS.find(x=>x.id===id);
const bidGrade=['any','chilled','certified'];
const bidId=['regular','premium'];
const grades={any:'Любое молоко',chilled:'Охлаждённое молоко',certified:'Молоко после анализа'};
export const AUCTION_INTERVAL_DAYS=2;
export const SITUATION_DAILY_LIMIT=3;
export function cleanOpportunities(raw){
 const cities={};
 for(const [id,r] of Object.entries(raw?.cities||{})){
  if(!cityKey(id)||!r||!situationById(r.id)||!['open','done','skipped'].includes(r.status)||!Number.isSafeInteger(r.day))continue;
  cities[id]={id:r.id,day:integer(r.day,1000000),status:r.status,choice:['service','demo','share'].includes(r.choice)?r.choice:null};
 }
 let auction=null;const a=raw?.auction;
 if(a&&cityKey(a.city)&&Number.isSafeInteger(a.day)&&Number.isSafeInteger(a.arrival)&&['waiting','open','sold','expired'].includes(a.status)){
  auction={city:a.city,day:integer(a.day,1000000),arrival:integer(a.arrival),status:a.status};
  if(a.status!=='waiting'){
   const bids=(Array.isArray(a.bids)?a.bids:[]).filter(b=>b&&bidId.includes(b.id)&&bidGrade.includes(b.grade)&&Number.isSafeInteger(b.milk)&&b.milk>0&&Number.isSafeInteger(b.high)&&Number.isSafeInteger(b.low)&&b.high>=b.low&&b.low>0).slice(0,2).map(b=>({id:b.id,grade:b.grade,milk:integer(b.milk,100000),high:integer(b.high,1e12),low:integer(b.low,1e12)}));
   if(!bids.length||!Number.isSafeInteger(a.started)||!Number.isSafeInteger(a.deadline)||a.deadline<=a.started||a.deadline-a.started>15*60000)auction=null;
   else Object.assign(auction,{started:integer(a.started),deadline:integer(a.deadline),bids,sold:bidId.includes(a.sold)?a.sold:null});
  }
 }
 return{version:1,daily:{day:integer(raw?.daily?.day,1000000),done:integer(raw?.daily?.done,SITUATION_DAILY_LIMIT)},cities,auction,lastAuctionDay:integer(raw?.lastAuctionDay,1000000)};
}
export function ensureOpportunities(s){s.opportunities??=cleanOpportunities();return s.opportunities;}
const available=s=>s.rulesRevision===3&&s.levels?.cow>=1&&(!tutorialStep(s)||s.network?.previewReady);
const quota=(s,now)=>{const a=ensureOpportunities(s),d=orderDay(now);if(a.daily.day!==d)a.daily={day:d,done:0};return a.daily;};
const owned=(s,id)=>s.campaign?.owned?.includes(id)===true;
function milkAvailable(s,grade){const q=saleQuote(s);return grade==='any'?q.total:q.items[grade]||0;}
function takeMilk(s,grade,n){
 if(!Number.isSafeInteger(n)||n<1||milkAvailable(s,grade)<n)return false;
 const p=ensureProduction(s),q=saleQuote(s),keys=grade==='any'?['raw','chilled','certified']:[grade];
 let left=n;for(const k of keys){const take=Math.min(left,q.items[k]||0);if(k==='raw')p.raw-=take;else if(k==='chilled')p.cooled-=take;else s.milk-=take;left-=take;}
 return left===0;
}
const actualXP=(s,n)=>Math.max(n,Math.round(n*(1+bookBonuses(s).xp)));
const scale=s=>Math.min(18,Math.max(1,1+cityIndex(s)*.55));
function scenarioChoices(s,m){
 const p=ensureProduction(s),cost=Math.max(5,Math.round(7*scale(s))),milk=Math.max(3,Math.floor(Math.min(15,productionSize(s)*.65)));
 const need=m.kind==='care'?p.feed<100||p.water<100:m.kind==='milking'?p.milkingLeft>=2:p.cooling>0&&p.coolingLeft>=2;
 const service=m.kind==='care'?{feed:Math.min(100,p.feed+45),water:Math.min(100,p.water+45)}:m.kind==='milking'?{milkingLeft:Math.max(0,p.milkingLeft*.45)}:{coolingLeft:Math.max(0.1,p.coolingLeft*.45)};
 const serviceEffect=m.kind==='care'?'Пополнение корма и воды до +45 п.п.':m.kind==='milking'?'Оставшееся ожидание надоя −55%':'Оставшееся время охлаждения −55%';
 const demo=m.kind==='care'?{water:100}:m.kind==='cooling'&&p.cooling>0&&p.coolingLeft>=2?{coolingLeft:Math.max(.1,p.coolingLeft*.65)}:{};
 const demoEffect=m.kind==='care'?'Поилка полностью пополнена':m.kind==='cooling'&&p.cooling>0&&p.coolingLeft>=2?'В игре: оставшееся охлаждение −35%':'Показ маркировки и учёта стада';
 const product=productById(m.product);
 return[
  {id:'service',title:m.service,cost,xp:actualXP(s,2),rep:0,effect:serviceEffect,apply:service,enabled:need&&s.money>=cost,reason:!need?'Сейчас помощь не нужна':s.money<cost?'Недостаточно монет':''},
  {id:'demo',title:m.demo,product:m.product,productName:product?.name,cost:0,xp:actualXP(s,5),rep:1,effect:m.kind==='cooling'&&Object.keys(demo).length===0?'Показ измерительного прибора':demoEffect,apply:demo,enabled:owned(s,m.product),reason:owned(s,m.product)?'':'Нужен товар на складе'},
  {id:'share',title:'Поделиться пробной партией',grade:m.grade,milk,cost:0,xp:actualXP(s,3),rep:3,effect:'Поддержка соседнего хозяйства',apply:{},enabled:milkAvailable(s,m.grade)>=milk,reason:milkAvailable(s,m.grade)>=milk?'':'Пока мало молока'}
 ];
}
export function situationOffer(s,now=Date.now(),{activate=true}={}){
 if(!available(s))return null;
 const store=ensureOpportunities(s),d=orderDay(now),q=quota(s,now),id=city(s);let row=store.cities[id];
 if(q.done>=SITUATION_DAILY_LIMIT)return null;
 if(!row||row.day!==d){
  if(!activate)return null;
  const pool=SITUATIONS.filter(m=>productById(m.product)&&(m.id!=='cold'||s.levels.cooler>0)),index=(hash(id)+(s.rankChallenge?.seed||d*13)+d*29)>>>0;
  row={day:d,id:pool[index%pool.length].id,status:'open',choice:null};store.cities[id]=row;
 }
 if(row.status!=='open')return null;
 const m=situationById(row.id);return {...m,token:id+':'+d+':'+m.id,day:d,city:id,deadline:nextOrderDay(now),choices:scenarioChoices(s,m),remaining:SITUATION_DAILY_LIMIT-q.done};
}
export function chooseSituation(s,token,choice,now=Date.now()){
 const ev=situationOffer(s,now),o=ev?.choices.find(c=>c.id===choice);
 if(!ev||token!==ev.token||!o?.enabled)return false;
 if(o.id==='share'&&!takeMilk(s,o.grade,o.milk))return false;
 if(o.cost>0)s.money-=o.cost;
 const p=ensureProduction(s);for(const [k,v] of Object.entries(o.apply))p[k]=v;
 // Apply exactly the displayed, product-adjusted XP; experience cannot be chosen by the client.
 if(s.network)s.network.xp=integer((s.network.xp||0)+o.xp,1e12);
 if(s.campaign)s.campaign.rep=integer((s.campaign.rep||0)+o.rep,1e12);
 const store=ensureOpportunities(s),r=store.cities[ev.city];r.status='done';r.choice=choice;quota(s,now).done++;
 recordCommand('chooseSituation',[token,choice]);return {choice,title:o.title,xp:o.xp,rep:o.rep,effect:o.effect};
}
export function dismissSituation(s,token,now=Date.now()){
 const ev=situationOffer(s,now);if(!ev||ev.token!==token)return false;
 const row=ensureOpportunities(s).cities[ev.city];row.status='skipped';recordCommand('dismissSituation',[token]);return true;
}
export function auctionUnlocked(s){
 return available(s)&&(s.network?.previewReady||((s.network?.orders?.[city(s)]||0)>=1&&s.levels.barn>=1));
}
function makeBids(s){
 const q=saleQuote(s),cap=managementTankCapacity(s),yieldSize=Math.max(1,productionSize(s)),i=cityIndex(s);
 const target=Math.max(3,Math.floor(Math.min(cap*.18,yieldSize*1.35,18+i*2)));
 const bonuses=bookBonuses(s),sale=salePrice=>salePrice*(1+bonuses.sale+territoryBonus(s));
 function bid(id,grade,milk){
  const key=grade==='any'?'raw':grade,unit=sale(q.prices[key]*(1+(grade==='certified'?bonuses.premium:grade==='chilled'?bonuses.chilled:bonuses.raw)));
  return {id,grade,milk,high:Math.ceil(milk*unit*1.75),low:Math.ceil(milk*unit*1.25)};
 }
 const bids=[bid('regular','any',target)];
 // Only require a higher grade when the player already has a meaningful stock of that grade.
 // A single-cow starter never needs an analyzer or a purchase to participate in the basic bid.
 const premium=s.levels.lab>0&&q.items.certified>=3?'certified':s.levels.cooler>0&&q.items.chilled>=3?'chilled':null;
 if(premium)bids.push(bid('premium',premium,Math.max(3,Math.min(target,q.items[premium]))));
 return bids;
}
function auctionDelay(s,day){return s.network?.previewReady?0:180000+(hash(city(s))+day*131)%240000;}
function auctionView(s,a,now){
 const duration=a.deadline-a.started,step=Math.min(3,Math.max(0,Math.floor(4*(now-a.started)/duration))),offerId=a.city+':'+a.day+':'+a.started,token=offerId+':'+step;
 return{...a,offerId,token,step,nextDrop:step===3?a.deadline:a.started+Math.ceil((step+1)*duration/4),bids:a.bids.map(b=>({...b,name:b.id==='premium'?'Премиальная молочная':'Районная ярмарка',gradeLabel:grades[b.grade],reward:Math.ceil(b.high-(b.high-b.low)*step/3),available:milkAvailable(s,b.grade),ready:a.status==='open'&&now<a.deadline&&milkAvailable(s,b.grade)>=b.milk}))};
}
export function auctionOffer(s,now=Date.now(),{activate=true}={}){
 if(!auctionUnlocked(s))return null;
 const store=ensureOpportunities(s),d=orderDay(now),id=city(s);let a=store.auction;
 if(a?.status==='open'&&now>=a.deadline){if(activate){a.status='expired';store.lastAuctionDay=a.day;}else return null;}
 // Keep an offered auction bound to its original city, preventing migration from increasing supply.
 if(a&&a.status==='waiting'&&a.day!==d){if(activate){a=null;store.auction=null;}else return null;}
 if(!a||['sold','expired'].includes(a.status)){
  if((store.lastAuctionDay&&d<store.lastAuctionDay+AUCTION_INTERVAL_DAYS)||!activate)return null;
  a={city:id,day:d,arrival:now+auctionDelay(s,d),status:'waiting'};store.auction=a;
 }
 if(a.city!==id)return null;
 if(a.status==='waiting'){
  if(!activate||now<a.arrival)return {...a,waiting:true};
  a.status='open';a.started=now;a.deadline=now+Math.min(8,5+Math.floor(cityIndex(s)/7))*60000;a.bids=makeBids(s);
 }
 return auctionView(s,a,now);
}
export function fulfillAuction(s,token,id,now=Date.now()){
 // The offer must have been scheduled/activated by ranked progression, never originated by a claim.
 const a=auctionOffer(s,now,{activate:false});
 const b=a?.bids?.find(x=>x.id===id);if(!a||a.token!==token||!b?.ready||!takeMilk(s,b.grade,b.milk))return 0;
 const store=ensureOpportunities(s);store.auction.status='sold';store.auction.sold=b.id;store.lastAuctionDay=a.day;
 s.money+=b.reward;s.earned+=b.reward;s.orders++;addXP(s,b.id==='premium'?9:6);if(s.campaign)s.campaign.rep=(s.campaign.rep||0)+(b.id==='premium'?2:1);
 recordCommand('fulfillAuction',[token,id]);return b.reward;
}
export function opportunityStatus(s,now=Date.now()){
 const situation=situationOffer(s,now),auction=auctionOffer(s,now,{activate:!s.ranked});
 const live=auction?.status==='open',ready=live&&auction.bids.some(x=>x.ready),waiting=auction?.status==='waiting';
 return{situation:!!situation,auction:!!live,auctionReady:!!ready,auctionWaiting:!!waiting,auctionArrival:waiting?auction.arrival:null,
 recommendation:ready?'Редкая заявка готова к отправке':live?'На торгах снижается ставка':situation?'На ферме новая ситуация':waiting?'Скоро редкие торги':'Сегодня тихая смена'};
}
