import {strategyBonus,strategyTime} from './strategy-weekly.mjs?v=2500';
import {trainingPrice} from './tutorial-core.mjs?v=2500';
import {recordCommand} from './command-capture.mjs?v=241';
import {investmentPlan,recordInvestment,effectiveUpgrade,progressBonus} from './upgrade-investments.mjs?v=2421';
import {localBonus} from './regional-perks.mjs?v=2421';
import {bookBonuses} from './catalog.mjs?v=2421';
import {cityPrice,penCapacity,cityIndex,cityHerdLimit} from './farm-rules.mjs?v=2421';
import {ensureProduction,storedMilk,careInterval,milkingCycle,coolingTime,autoCoolingTime,labDuration} from './production.mjs?v=2500';
// Economy v2: the player owns an empty plot and exactly the cost of the first cow.
// All prices and milk categories below are fictional game values, not real pricing
// or guidance on the commercial circulation of untested milk.
export const START_MONEY=30;
export const economyPrices={
 cow:{base:30,growth:1.55},barn:{base:90,growth:1.65},milker:{base:180,growth:1.7},cooler:{base:260,growth:1.75},lab:{base:420,growth:1.8},pen:{base:125,growth:1.72},staff:{base:780,growth:1.85},care:{base:1850,growth:2.1},feeder:{base:55,growth:1.75},drinker:{base:65,growth:1.75},territory:{base:180,growth:1.7}
};
export function economyPrice(s,id){
 const config=economyPrices[id];if(!config)return Infinity;
 const starter=trainingPrice(s,id);if(starter!==null)return starter;
 const plan=investmentPlan(s,id),level=s.levels[id]||0;
 // Early levels grow geometrically; later levels use a long, bounded curve.
 // Each stage retains ordinary installment pricing and a premium final payment.
 const factor=s.rulesRevision===3?config.growth**Math.min(5,level)*(1+Math.max(0,level-5)*.16)**2.4:config.growth**level;
 const normal=Math.max(1,Math.ceil(cityPrice(s,Math.floor(config.base*factor))*(1-(bookBonuses(s)[id+'Cost']||0))));
 return s.rulesRevision===3&&plan.final?Math.ceil(normal*plan.multiplier):normal;
}
export function ensureEconomy(s,newGame=false){
 if(s.economy===2){if(!Object.hasOwn(s.levels,'barn'))s.levels.barn=0;ensureProduction(s).market=true;return s;}
 const migrate=f=>{
  f.levels.barn=Math.max(1,f.levels.cow||0);
  f.levels.cow=Math.min(100,(f.levels.cow||0)+1);
  if(f.production){f.production.market=true;f.production.auto=true;f.production.autoTest=f.levels.lab>0;}
 };
 if(newGame){s.money=START_MONEY;s.levels={cow:0,barn:0,milker:0,cooler:0,lab:0};}
 else{
  const old=Object.values(s.levels).reduce((a,b)=>a+b,0);migrate(s);
  const delta=Object.values(s.levels).reduce((a,b)=>a+b,0)-old;
  if(s.network){s.network.baselines[s.network.active]=(s.network.baselines[s.network.active]||0)+delta;for(const [id,f] of Object.entries(s.network.farms||{})){const n=Object.values(f.levels).reduce((a,b)=>a+b,0);migrate(f);s.network.baselines[id]=(s.network.baselines[id]||0)+Object.values(f.levels).reduce((a,b)=>a+b,0)-n;}}
 }
 s.economy=2;const p=ensureProduction(s);p.market=true;p.auto=true;p.autoTest=s.levels.lab>0;return s;
}
export function upgradeRequirement(s,id){
 const l=s.levels;
 if(l[id]>=100)return 'Достигнут максимальный уровень';
 if(id==='cow'){if(s.rulesRevision===3&&l.cow>=cityHerdLimit(cityIndex(s)))return 'Максимальное стадо этого города';return s.rulesRevision===3&&l.cow>=penCapacity(l.pen)?'Расширь загон, чтобы добавить коров':'';}
 if(l.cow<1)return 'Сначала купи корову';
 if(id==='pen')return s.rulesRevision===3&&penCapacity(l.pen)>=cityHerdLimit(cityIndex(s))?'Максимальный загон этого города':'';
 if(id==='barn'||id==='feeder'||id==='drinker')return '';
 if(id==='territory')return l.barn>0?'':'Сначала построй коровник';
 if(id==='staff')return l.staff>=cityIndex(s)+1?'Максимальная команда этого города':l.barn>0&&l.cooler>0?'':'Нужны коровник и охладитель';
 if(id==='care')return l.staff>0?'':'Сначала найми работников';
 if(l.barn<1)return 'Сначала построй коровник';
 if(id==='milker'||id==='cooler')return '';
 if(id==='lab'&&l.cooler<1)return 'Сначала купи охладитель';
 return '';
}
export function buyEconomic(s,id){recordCommand('buyEconomic',[id]);
 if(!economyPrices[id]||upgradeRequirement(s,id))return false;
 const price=economyPrice(s,id);if(s.money<price||!Number.isFinite(price))return false;
 const p=ensureProduction(s),oldCycle=milkingCycle(s),oldCooling=p.auto?autoCoolingTime(s):coolingTime(s),oldCare=careInterval(s),oldLab=labDuration(s);
 s.money-=price;const complete=s.rulesRevision!==3||recordInvestment(s,id,investmentPlan(s,id));
 if(complete)s.levels[id]=(s.levels[id]||0)+1;
 // Rescale the remaining portion of a running cycle after every investment.
 if(s.rulesRevision===3){if(p.milkingLeft>0)p.milkingLeft=Math.max(0,p.milkingLeft*milkingCycle(s)/oldCycle);if(p.coolingLeft>0)p.coolingLeft*=((p.auto?autoCoolingTime(s):coolingTime(s))/oldCooling);if(p.careLeft>0)p.careLeft*=careInterval(s)/oldCare;if(p.lab?.left>0&&id==='lab'){p.lab.left*=labDuration(s)/oldLab;p.lab.duration=labDuration(s);}}
 if(id==='care'&&complete)ensureProduction(s).careLeft=Math.min(ensureProduction(s).careLeft||0,careInterval(s));
 if(id==='lab'&&complete&&s.levels.lab===1){const p=ensureProduction(s);if(!p.sensorAutoChosen)p.autoTest=p.tests>0;}
 return true;
}
export const territoryBonus=s=>s.rulesRevision===3?progressBonus(effectiveUpgrade(s,'territory'),.02,.20,.15):Math.min(.20,(s.levels.territory||0)*.02);
export function marketUnitPrices(s){
 const modern=s.rulesRevision===3,factor=modern?Math.pow(1.14,cityIndex(s)):1,round=n=>modern?Math.round(n*100)/100:Math.round(n);
 return{raw:Math.round(2*factor*(1+localBonus(s,'raw'))),chilled:round((3+(modern?progressBonus(effectiveUpgrade(s,'cooler'),.25,3,1.5):Math.min(3,Math.floor(s.levels.cooler/4))))*factor*(1+localBonus(s,'chilled'))*(1+strategyBonus(s,'chilled'))),certified:round((5+(modern?progressBonus(effectiveUpgrade(s,'lab'),1,12,8):Math.min(12,s.levels.lab)+Math.min(4,(s.campaign?.owned||[]).filter(x=>['test','ekomilk','scan'].includes(x)).length)))*factor*(1+localBonus(s,'premium'))*(1+strategyBonus(s,'premium')))};
}
export function saleQuote(s){
 const p=ensureProduction(s),prices=marketUnitPrices(s),items={raw:Math.floor(p.raw),chilled:Math.floor(p.cooled),certified:Math.floor(s.milk)};
 const total=Object.values(items).reduce((a,b)=>a+b,0);
 const b=bookBonuses(s),value=Math.ceil((Object.entries(items).reduce((a,[k,n])=>a+n*prices[k]*(k==='certified'?1+b.premium:k==='raw'?1+b.raw:1+b.chilled),0))*(1+b.sale +territoryBonus(s)));
 return{total,value,items,prices};
}
function consume(s,items){const p=ensureProduction(s);p.raw-=items.raw||0;p.cooled-=items.chilled||0;s.milk-=items.certified||0;}
export function sellMarket(s){recordCommand('sellMarket',[]);
 const quote=saleQuote(s);if(quote.total<=0)return 0;
 consume(s,quote.items);s.money+=quote.value;s.earned+=quote.value;return quote.value;
}
const buyers=['Пекарня «Колос»','Кафе «Доброе утро»','Сыроварня «Луговая»','Городская молочная'];
export function marketOrder(s,premium=false){
 const q=saleQuote(s),count=s.network?.orders?.[s.network.active]||0;
 const limit=Math.min(90,18+Math.min(count,12)*6);
 if(premium){const litres=Math.min(120,limit+12);return{name:'Премиальная сыроварня',milk:litres,reward:Math.ceil(litres*q.prices.certified*1.6),ready:s.levels.lab>0&&q.items.certified>=litres,premium:true};}
 const litres=limit;
 return{name:buyers[count%buyers.length],milk:litres,reward:Math.ceil(litres*2.7),ready:q.total>=litres,premium:false};
}
export function fulfillMarket(s,premium=false){recordCommand('fulfillMarket',[premium]);
 const o=marketOrder(s,premium),q=saleQuote(s);if(!o.ready)return 0;
 let remaining=o.milk,chosen={raw:0,chilled:0,certified:0};
 for(const k of premium?['certified']:['raw','chilled','certified']){const take=Math.min(remaining,q.items[k]);chosen[k]=take;remaining-=take;}
 if(remaining>0)return 0;
 consume(s,chosen);s.money+=o.reward;s.earned+=o.reward;s.orders++;if(s.campaign)s.campaign.rep+=premium?2:1;return o.reward;
}
