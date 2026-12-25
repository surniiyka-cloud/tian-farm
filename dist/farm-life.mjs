import {managementScenarioBonus} from './farm-management.mjs?v=2421';
import {recordCommand} from './command-capture.mjs?v=241';
import {cityIndex,cityFactor} from './farm-rules.mjs?v=2421';
import {regionalPerk} from './regional-perks.mjs?v=2421';
import {productById,shopProducts} from './catalog.mjs?v=2421';
import {tutorialStep} from './tutorial-core.mjs?v=2415';
import {herdProfile} from './herd-profiles.mjs?v=2418';
const int=(n,max=1e12)=>Number.isFinite(n)?Math.max(0,Math.min(max,Math.floor(n))):0;
const day=now=>Math.floor((now+3*3600000)/86400000);
const city=s=>s.network?.active||'kirov';
const missions=[
 {id:'herd',name:'Кто потерял бирку?',story:'Сотрудник перепутал карточки стада. Найди нужную бурёнку и верни её в ведомость.',product:'kb-e945e541f1bc',target:'cow',mode:'identity',goal:'Найди корову по имени и номеру'},
 {id:'care',name:'Стадо проголодалось',story:'Проверь, что у бурёнок достаточно корма и воды. Подбери инвентарь для комфорта стада.',product:'kb-ba4f855fc2b0',target:'cow',mode:'care',goal:'Пополнить корм и воду до 85%'},
 {id:'milk',name:'Утренняя смена',story:'Поступил запрос на свежую партию. Подбери средство учёта надоя и собери молоко.',product:'kb-9d49a32ead9c',target:'milker',mode:'milk',goal:'Собрать новый надой'},
 {id:'cold',name:'Холодная поставка',story:'Партнёр просит охлаждённое молоко. Какой прибор подойдёт для контроля температуры?',product:'kb-d46b5f155d79',target:'cooler',mode:'cold',goal:'Охладить новую партию'},
 {id:'check',name:'Партия под контролем',story:'Лаборатория получила запрос на экспресс-проверку антибиотиков. Выбери подходящий тест.',product:'test',target:'lab',mode:'check',goal:'Завершить одну игровую проверку'},
 {id:'order',name:'Покупатель ждёт',story:'Местный покупатель попросил поставку. Подбери товар для идентификации стада и выполни обычный заказ.',product:'marker',target:'cow',mode:'order',goal:'Выполнить один заказ на доске'}
];
const byId=id=>missions.find(x=>x.id===id);
export function cleanLife(raw){
 const cities={};
 for(const [key,r] of Object.entries(raw?.cities||{})){
  if(!/^[a-z]{3,15}$/.test(key)||!r||typeof r!=='object')continue;
  const event=r.event,clean={mastered:!!r.mastered,count:int(r.count,100000),lastDay:int(r.lastDay),history:[...new Set((Array.isArray(r.history)?r.history:[]).filter(id=>byId(id)))]};
  if(event&&byId(event.id)&&Number.isSafeInteger(event.day)&&['active','done'].includes(event.status)){clean.event={id:event.id,day:int(event.day),status:event.status,base:int(event.base),goal:int(event.goal,100000),cow:int(event.cow,100),product:byId(event.id).product};}
  cities[key]=clean;
 }
 return {version:1,daily:{day:int(raw?.daily?.day),done:int(raw?.daily?.done,3)},cities};
}
export function ensureLife(s){s.life??=cleanLife();s.life.cities??={};s.life.daily??={day:0,done:0};return s.life;}
const entry=s=>{const life=ensureLife(s);return life.cities[city(s)]??={mastered:false,count:0,lastDay:0,history:[]};};
const available=s=>s.rulesRevision===3&&s.levels.cow>0&&!tutorialStep(s);
const prod=s=>s.production||{};
const metric=(s,m)=>m==='milk'?int(prod(s).totalMilk):m==='cold'?int(prod(s).totalCooled):m==='check'?int(prod(s).released)+int(prod(s).isolated):m==='order'?int(s.network?.orders?.[city(s)]):0;
const quota=(s,now)=>{const a=ensureLife(s),d=day(now);if(a.daily.day!==d)a.daily={day:d,done:0};return a.daily;};
function eligible(s,m,now){
 if(!productById(m.product))return false;
 if(m.mode==='identity')return s.levels.cow>=2;
 if(m.mode==='check')return s.levels.lab>0&&s.levels.cooler>0&&prod(s).tests>0;
 if(m.mode==='cold')return s.levels.cooler>0;
 if(m.mode==='order')return (s.network?.boards?.[city(s)]||[]).filter(x=>x.doneDay===day(now)).length<6;
 if(m.mode==='care')return Math.min(prod(s).feed||0,prod(s).water||0)<85;
 return true;
}
function options(m,seed){
 const p=productById(m.product),pool=shopProducts.filter(x=>x.id!==m.product&&x.group!==p.group);
 const a=[m.product,pool[(seed+7)%pool.length].id,pool[(seed+13)%pool.length].id];
 return a.sort((x,y)=>((x.charCodeAt(x.length-1)*31+seed)%97)-((y.charCodeAt(y.length-1)*31+seed)%97));
}
export function lifeOffers(s,now=Date.now()){
 if(!available(s))return [];
 const q=quota(s,now),row=entry(s),d=day(now);if(q.done>=3||row.lastDay===d||row.event?.day===d&&row.event.status==='active')return [];
 const i=cityIndex(s),pool=missions.filter(m=>eligible(s,m,now)),shift=(d+i*3)%Math.max(1,pool.length);
 return [...pool.slice(shift),...pool.slice(0,shift)].slice(0,3).map(m=>({...m,options:options(m,d+i*31),productInfo:productById(m.product)}));
}
function targetFor(s,m){const i=cityIndex(s);if(m.mode==='identity')return 1;if(m.mode==='care')return 85;if(m.mode==='milk')return Math.max(5,Math.min(30,Math.floor(s.levels.cow*5)));if(m.mode==='cold')return Math.max(5,Math.min(30,Math.floor(s.levels.cow*5)));return 1;}
export function startLifeEvent(s,id,product,now=Date.now()){
 const m=lifeOffers(s,now).find(x=>x.id===id);if(!m||product!==m.product)return false;
 recordCommand('startLifeEvent',[id,product]);const row=entry(s),d=day(now);row.event={id,day:d,status:'active',base:metric(s,m.mode),goal:targetFor(s,m),cow:(d+cityIndex(s)*11)%s.levels.cow,product};return true;
}
export function activeLife(s,now=Date.now()){
 if(!available(s))return null;const e=entry(s).event;if(!e||e.day!==day(now)||e.status!=='active')return null;const m=byId(e.id);
 const n=m.mode==='care'?Math.floor(Math.min(prod(s).feed||0,prod(s).water||0)):m.mode==='identity'?0:Math.max(0,metric(s,m.mode)-e.base);
 return {...m,...e,progress:Math.min(e.goal,n),ready:m.mode!=='identity'&&n>=e.goal,reward:Math.ceil(24*cityFactor(cityIndex(s))*(s.campaign?.owned?.includes(m.product)?1.25:1)*(1+managementScenarioBonus(s,({identity:'care',care:'care',milk:'milking',cold:'logistics',check:'lab',order:'logistics'})[m.mode],m.product))),cowProfile:herdProfile(cityIndex(s),e.cow,entry(s).mastered)};
}
export function finishLifeEvent(s,proof,now=Date.now()){
 const e=activeLife(s,now),q=quota(s,now);if(!e||q.done>=3||(e.mode==='identity'?proof!==e.cow:!e.ready))return 0;
 recordCommand('finishLifeEvent',[proof??null]);const row=entry(s);row.event.status='done';row.count++;row.lastDay=day(now);if(!row.history.includes(e.id))row.history.push(e.id);q.done++;s.money+=e.reward;s.earned+=e.reward;if(s.network)s.network.xp=(s.network.xp||0)+5;if(s.campaign)s.campaign.rep=(s.campaign.rep||0)+1;return e.reward;
}
export function abandonLifeEvent(s,now=Date.now()){
 const e=activeLife(s,now);if(!e)return false;recordCommand('abandonLifeEvent',[]);delete entry(s).event;return true;
}
export function cityMastery(s){
 const p=regionalPerk(s),i=cityIndex(s),r=entry(s),l=s.levels;
 const type=p.kind, spec=type==='yield'||type==='raw'?{key:'milk',label:'Надой в этом городе',goal:Math.max(100,100+i*25),n:int(prod(s).totalMilk),build:'cow'}:type==='cooling'||type==='chilled'?{key:'cold',label:'Охлаждено молока',goal:Math.max(80,80+i*20),n:int(prod(s).totalCooled),build:'cooler'}:type==='lab'||type==='premium'?{key:'check',label:'Завершено проверок',goal:3+Math.floor(i/4),n:int(prod(s).released)+int(prod(s).isolated),build:'lab'}:type==='care'?{key:'care',label:'Уровень автоматического ухода',goal:Math.min(5,2+Math.floor(i/5)),n:int(l.care),build:'care'}:{key:'order',label:'Местные поставки',goal:3+Math.floor(i/3),n:int(s.network?.orders?.[city(s)]),build:'cow'};
 const events=Math.min(2,r.count),ready=available(s)&&!r.mastered&&spec.n>=spec.goal&&events>=1;
 return {...p,...spec,perkLabel:p.label,events,mastered:r.mastered,ready,extra:.04,cityIndex:i};
}
export function claimCityMastery(s){const m=cityMastery(s);if(!m.ready)return false;recordCommand('claimCityMastery',[]);entry(s).mastered=true;if(s.network)s.network.xp=(s.network.xp||0)+20;if(s.campaign)s.campaign.rep=(s.campaign.rep||0)+3;return true;}
export function lifeStatus(s,now=Date.now()){
 const r=entry(s),q=quota(s,now);return{events:r.count,doneToday:r.lastDay===day(now),remaining:3-q.done,mastered:r.mastered,available:available(s)};
}
