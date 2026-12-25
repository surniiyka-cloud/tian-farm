import {managementTankCapacity} from './farm-management.mjs?v=2500';
import {recordCommand} from './command-capture.mjs?v=241';
import {refillTests} from './production.mjs?v=2500';
/* Brand assets and product names from https://tian-trade.ru/catalog/ .
   All prices, effects, reputation and deliveries below are fictional game rules. */
import {products,productPrice,bookBonuses} from './catalog.mjs?v=2421';
import {cleanAchievementClaims,cleanAwardStats,featureUnlocked} from './achievements.mjs?v=241';
export {products};
export const scenarios=[
 {id:'flies',title:'Гости на ферме',question:'В коровнике много летающих насекомых. Какое решение из каталога предназначено для их отлова?',answer:'fly',options:['marker','fly','test'],fact:'Липучка TIAN предназначена для отлова летающих насекомых.'},
 {id:'mark',title:'Новая группа бурёнок',question:'Нужно различать группы животных с помощью цветного маркера. Что выбрать?',answer:'marker',options:['ekomilk','scan','marker'],fact:'Маркер ANKAR используют для цветной идентификации животных.'},
 {id:'milk',title:'Приёмка молока',question:'Какой товар предназначен для определения четырёх групп антибиотиков в пробе молока?',answer:'test',options:['test','spray','fly'],fact:'4Sensor BSCT — экспресс-тест на четыре группы антибиотиков.'},
 {id:'paint',title:'Отметка на стойле',question:'В заявке указана именно маркировочная краска в аэрозольном баллоне. Что отправим?',answer:'spray',options:['marker','spray','scan'],fact:'Маркировочная краска ANKAR выпускается в форме аэрозоля.'},
 {id:'composition',title:'Лабораторный отчёт',question:'Лаборанту нужен ультразвуковой анализатор шести параметров состава молока. Что выбрать?',answer:'ekomilk',options:['scan','test','ekomilk'],fact:'EKOMILK-120 — анализатор состава молока на шесть параметров.'},
 {id:'cells',title:'Специализированный анализ',question:'Какой из этих приборов предназначен для определения количества соматических клеток?',answer:'scan',options:['scan','fly','ekomilk'],fact:'EKOMILK-Skan предназначен для определения соматических клеток.'},
];
export const routes=[
 {id:'kirov',name:'Киров',label:'Уютная ферма',required:['fly','marker'],rep:2,litres:45,bonus:1.75,award:1},
 {id:'kazan',name:'Казань',label:'Молочный комплекс',required:['test','ekomilk'],rep:5,litres:90,bonus:2,award:2},
 {id:'spb',name:'Санкт-Петербург',label:'Лабораторный центр',required:['spray','scan'],rep:10,litres:150,bonus:2.25,award:3},
 {id:'moscow',name:'Москва',label:'Флагманская поставка',required:['test','ekomilk','scan','marker','fly','spray'],rep:16,litres:240,bonus:2.5,award:4}
];
const clampInt=(n,max=1e9)=>Number.isInteger(n)&&n>=0?Math.min(n,max):0;
const ids=(x,allowed)=>Array.isArray(x)?[...new Set(x.filter(k=>allowed.includes(k)))]:[];
export const dayKey=(now=Date.now())=>new Date(now+3*3600000).toISOString().slice(0,10);
const Ncare=s=>Math.max(0,Number(s.campaign?.stats?.careActions)||0);
const initialDaily=(s,now)=>({day:dayKey(now),taps:s.taps,collected:s.collected,orders:s.orders,answered:[],cases:[],games:[],claimed:[],eventWon:false,academy:featureUnlocked(s,'academy'),careStart:Ncare(s)});
export function cleanCampaign(raw,s,now=Date.now()){
 const c=raw&&typeof raw==='object'?raw:{};
 const daily=c.daily&&c.daily.day===dayKey(now)?c.daily:null;
 return {achievements:cleanAchievementClaims(c.achievements,c.claimed),stats:cleanAwardStats(c.stats,c.daily),owned:ids(c.owned,products.map(p=>p.id)),rep:clampInt(c.rep),solved:ids(c.solved,scenarios.map(x=>x.id)),advanced:ids(c.advanced,['lab-set','milking-set','herd-set','workshop-set']),delivered:Object.fromEntries(routes.map(r=>[r.id,clampInt(c.delivered?.[r.id])])),claimed:ids(c.claimed,['start','supply','expert','route','network','master']),daily:daily?{day:daily.day,taps:Number.isFinite(daily.taps)?Math.min(s.taps,Math.max(0,daily.taps)):s.taps,collected:Number.isFinite(daily.collected)?Math.min(s.collected,Math.max(0,daily.collected)):s.collected,orders:Number.isFinite(daily.orders)?Math.min(s.orders,Math.max(0,daily.orders)):s.orders,answered:ids(daily.answered,scenarios.map(x=>x.id)),cases:ids(daily.cases,['lab-set','milking-set','herd-set','workshop-set']),games:ids(daily.games,['memory','sort']),claimed:ids(daily.claimed,['tap','collect','delivery','quiz','all']),eventWon:!!daily.eventWon,academy:typeof daily.academy==='boolean'?daily.academy:featureUnlocked({...s,campaign:c},'academy'),careStart:Number.isFinite(daily.careStart)?Math.max(0,daily.careStart):0}:initialDaily(s,now)};
}
export function ensureCampaign(s,now=Date.now()){
 if(!s.campaign)s.campaign=cleanCampaign(null,s,now);
 else if(s.campaign.daily.day!==dayKey(now))s.campaign.daily=initialDaily(s,now);
 s.campaign.achievements??=cleanAchievementClaims(null,s.campaign.claimed);s.campaign.stats??=cleanAwardStats(null,s.campaign.daily);
 return s.campaign;
}
const addReward=(s,reward,rep=0)=>{s.money+=reward;s.earned+=reward;ensureCampaign(s).rep+=rep;};
const level=s=>1+Math.floor(Object.values(s.levels).reduce((a,b)=>a+b,0)/3);
export function buyProduct(s,id){recordCommand('buyProduct',[id]);
 const c=ensureCampaign(s),p=products.find(x=>x.id===id);
 if(s.rulesRevision===3&&id==='test')return !!refillTests(s);
 if(!p||c.owned.includes(id)||level(s)<p.level||s.money<productPrice(s,p))return false;
 s.money-=productPrice(s,p);c.owned.push(id);c.rep+=p.rep;return true;
}
export function currentScenario(s){
 const c=ensureCampaign(s);
 return scenarios.find(q=>!c.daily.answered.includes(q.id))||null;
}
export function answerScenario(s,questionId,answer){recordCommand('answerScenario',[questionId,answer]);
 const c=ensureCampaign(s),q=scenarios.find(x=>x.id===questionId);
 if(!q||!q.options.includes(answer)||c.daily.answered.includes(q.id))return {status:'unavailable'};
 if(q.answer!==answer)return {status:'wrong'};
 c.daily.answered.push(q.id);
 const first=!c.solved.includes(q.id);if(first)c.solved.push(q.id);
 const reward=Math.ceil((first?50+level(s)*10:15)*(1+bookBonuses(s).academy));
 addReward(s,reward,first?2:0);
 return{status:'correct',reward,rep:first?2:0,fact:q.fact};
}
export function routeQuote(s,id){
 const c=ensureCampaign(s),r=routes.find(x=>x.id===id);if(!r)return null;
 const capacity=managementTankCapacity(s), count=c.delivered[id];
 const litres=Math.min(capacity,Math.max(20,r.litres+Math.min(count,12)*15));
 const missing=r.required.filter(k=>!c.owned.includes(k));
 return{...r,count,litres,missing,ready:missing.length===0&&c.rep>=r.rep&&s.milk>=litres,
   pay:Math.ceil(litres*(2+s.levels.lab)*r.bonus),locked:missing.length>0||c.rep<r.rep};
}
export function deliverRoute(s,id){
 const r=routeQuote(s,id);if(!r?.ready)return null;
 s.milk-=r.litres;s.orders++;ensureCampaign(s).delivered[id]++;
 addReward(s,r.pay,r.award);return{pay:r.pay,rep:r.award};
}
export function dailyGoals(s){
 const c=ensureCampaign(s),d=c.daily;
 return[
 {id:'tap',label:s.production?'Циклы дойки':'Ручной сбор',n:Math.max(0,s.taps-d.taps),goal:s.production?3:15,reward:Math.ceil(40*(1+bookBonuses(s).daily))},
 {id:'collect',label:'Пополнить танк',n:Math.max(0,Math.floor(s.collected-d.collected)),goal:80,reward:Math.ceil(60*(1+bookBonuses(s).daily))},
 {id:'delivery',label:'Выполнить поставку',n:Math.max(0,s.orders-d.orders),goal:1,reward:Math.ceil(85*(1+bookBonuses(s).daily))},
 {id:'quiz',label:s.rulesRevision===3&&!d.academy?'Пополнить корм и воду':s.rulesRevision===3?'Собрать комплект в Академии':'Ответить в Академии',n:s.rulesRevision===3&&!d.academy?Math.max(0,Ncare(s)-(d.careStart||0)):s.rulesRevision===3?(d.cases||[]).length:d.answered.length,goal:s.rulesRevision===3&&!d.academy?2:1,reward:Math.ceil(65*(1+bookBonuses(s).daily))}
 ];
}
export function claimDaily(s,id){recordCommand('claimDaily',[id]);
 const c=ensureCampaign(s),d=c.daily;
 if(d.claimed.includes(id))return 0;
 const goals=dailyGoals(s);
 const g=goals.find(x=>x.id===id);
 if(id==='all'){if(!goals.every(x=>d.claimed.includes(x.id)))return 0;d.claimed.push(id);c.stats.dailyAll++;const reward=Math.ceil(150*(1+bookBonuses(s).daily));addReward(s,reward,3);return reward;}
 if(!g||g.n<g.goal)return 0;d.claimed.push(id);c.stats.dailyClaims++;addReward(s,g.reward,1);return g.reward;
}
export function milestones(s){
 const c=ensureCampaign(s),deliveries=Object.values(c.delivered).reduce((a,b)=>a+b,0);
 return[
 {id:'start',title:'Первое хозяйство',desc:'Дойди до 2-го уровня фермы.',n:level(s),goal:2,pay:80,rep:1,tab:'upgrades'},
 {id:'supply',title:'Комплект от ТИАН',desc:'Собери 2 разных товара на складе.',n:c.owned.length,goal:2,pay:100,rep:2,tab:'catalog'},
 {id:'expert',title:'Знаток ассортимента',desc:'Реши 3 разных задачи Академии.',n:s.rulesRevision===3?(c.advanced||[]).length:c.solved.length,goal:3,pay:150,rep:2,tab:'orders'},
 {id:'route',title:'Первый регион',desc:s.rulesRevision===3?'Открой следующее хозяйство.':'Отправь региональную поставку.',n:s.rulesRevision===3?Math.max(0,(s.network?.unlocked?.length||1)-1):deliveries,goal:1,pay:200,rep:3,tab:'orders'},
 {id:'network',title:'Сеть партнёров',desc:s.rulesRevision===3?'Собери 20 товаров ТИАН.':'Открой все 6 товаров.',n:c.owned.length,goal:s.rulesRevision===3?20:6,pay:500,rep:4,tab:'catalog'},
 {id:'master',title:'Флагманская ферма',desc:s.rulesRevision===3?'Развивай сеть хозяйств до пяти городов.':'Выполни поставки во все 4 региона.',n:s.rulesRevision===3?s.network?.unlocked?.length||1:Object.values(c.delivered).filter(n=>n>0).length,goal:s.rulesRevision===3?5:4,pay:1000,rep:5,tab:'orders'}
 ];
}
export function claimMilestone(s,id){
 const c=ensureCampaign(s),m=milestones(s).find(x=>x.id===id);
 if(!m||m.n<m.goal||c.claimed.includes(id))return 0;
 c.claimed.push(id);addReward(s,m.pay,m.rep);return m.pay;
}

export function claimFlyEvent(s,hits){recordCommand('claimFlyEvent',[hits]);
 const c=ensureCampaign(s);if(!(s.rulesRevision===3?c.owned.some(id=>id==='fly'||products.find(p=>p.id===id)?.group==='Дезинсекция'):c.owned.includes('fly'))||c.daily.eventWon||!Number.isInteger(hits)||hits<8)return 0;
 c.daily.eventWon=true;c.stats.gamesWon++;const reward=120+level(s)*20;addReward(s,reward,2);return reward;
}

export function claimAdvancedCase(s,id,answers){recordCommand('claimAdvancedCase',[id,answers]);const c=ensureCampaign(s);c.daily.cases??=[];c.advanced??=[];if(!['lab-set','milking-set','herd-set','workshop-set'].includes(id)||c.daily.cases.includes(id))return 0;c.daily.cases.push(id);const first=!c.advanced.includes(id);if(first)c.advanced.push(id);const reward=Math.ceil((first?120:35)*(1+bookBonuses(s).academy));addReward(s,reward,first?2:0);return reward;}
export function claimGameChallenge(s,id,reward,proof){recordCommand('claimGameChallenge',[id,reward,proof]);const c=ensureCampaign(s);c.daily.games??=[];if(!['memory','sort'].includes(id)||c.daily.games.includes(id))return 0;const actual=id==='memory'?160:180;c.daily.games.push(id);c.stats.gamesWon++;addReward(s,actual,2);return actual;}
