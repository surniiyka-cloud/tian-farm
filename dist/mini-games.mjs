// Optional tactile training games. The client can animate inputs optimistically,
// but the server replays a bounded, deterministic proof against its own clock,
// seed, city and daily attempt ledger. No client reward or milk totals accepted.
import {recordCommand} from './command-capture.mjs?v=241';
import {cityIndex} from './farm-rules.mjs?v=2421';
import {tutorialStep} from './tutorial-core.mjs?v=2500';
import {addXP} from './farm-play.mjs?v=2421';
import {shopProducts} from './catalog.mjs?v=2421';
export const miniGameIds=['load','care','pack'];
export const MINI_GAME_MS=120000;
export const MINI_GAME_COOLDOWN=25000;
export const MINI_GAME_ATTEMPTS=3;
export const miniGames={
 load:{id:'load',title:'Точная загрузка',subtitle:'Молоковоз',description:'Удерживай подачу и отпускай в зелёной зоне. Три точных секции!',target:3,maxProof:6,base:35},
 care:{id:'care',title:'Забота о бурёнке',subtitle:'Уход за стадом',description:'Проведи пальцем по четырём подсвеченным участкам шерсти.',target:4,maxProof:8,base:30},
 pack:{id:'pack',title:'Собери заказ ТИАН',subtitle:'Комплектация',description:'Найди нужный товар и перетащи его в коробку. Четыре позиции!',target:4,maxProof:8,base:40}
};
const clamp=(v,n,m)=>Number.isFinite(v)?Math.min(m,Math.max(n,Math.floor(v))):n;
const isId=id=>miniGameIds.includes(id);
const day=now=>Math.floor((now+3*3600000)/86400000);
const city=s=>s.network?.active||'kirov';
function blank(d=0,total=0){return{version:1,day:d,won:[],attempts:{},lastStart:{},active:null,total};}
export function cleanMiniGames(raw){
 if(!raw||typeof raw!=='object')return blank();
 const d=clamp(raw.day,0,1000000),out=blank(d,clamp(raw.total,0,1e9));
 out.won=[...new Set(Array.isArray(raw.won)?raw.won.filter(isId):[])].slice(0,3);
 for(const id of miniGameIds){const attempts=clamp(raw.attempts?.[id],0,MINI_GAME_ATTEMPTS),last=clamp(raw.lastStart?.[id],0,1e15);if(attempts)out.attempts[id]=attempts;if(last)out.lastStart[id]=last;}
 const a=raw.active;
 if(a&&isId(a.id)&&!out.won.includes(a.id)&&a.day===d&&typeof a.city==='string'&&/^[a-z]{3,15}$/.test(a.city)&&Number.isSafeInteger(a.seed)&&a.seed>=0&&a.seed<=0xffffffff&&Number.isSafeInteger(a.started)&&a.started>0&&out.attempts[a.id]>0&&a.attempt===out.attempts[a.id]){
  out.active={id:a.id,city:a.city,day:d,seed:a.seed,started:a.started,attempt:a.attempt,cityIndex:clamp(a.cityIndex,0,19)};
 }
 return out;
}
export function ensureMiniGames(s,now=Date.now()){
 const d=day(now);if(!s.miniGames||s.miniGames.day!==d)s.miniGames=blank(d,s.miniGames?.total||0);
 const m=s.miniGames;if(m.active&&(m.active.city!==city(s)||now>m.active.started+MINI_GAME_MS||m.active.day!==d))m.active=null;return m;
}
// First training sale/order is sufficient even before the final upgrade tutorial.
// All exercises use demonstration stock and do not gate normal production.
export function miniGamesUnlocked(s){return!!(s?.levels?.cow>0&&(!tutorialStep(s)||(s.network?.orders?.kirov||0)>0||(s.orders||0)>0));}
export function miniGameReward(s,id,errors=0,index=cityIndex(s)){
 if(!isId(id))return 0;const cfg=miniGames[id],bonus=Math.min(38,Math.max(0,index)*2);
 return Math.max(12,Math.floor((cfg.base+bonus)*(1-Math.min(3,Math.max(0,errors))*.08)));
}
export function miniGameAvailability(s,id,now=Date.now()){
 if(!isId(id)||!miniGamesUnlocked(s))return{status:'locked',id,ready:false,reason:'Выполни первый заказ'};
 const m=ensureMiniGames(s,now),active=m.active,tries=m.attempts[id]||0,retry=Math.max(0,(m.lastStart[id]||0)+MINI_GAME_COOLDOWN-now),reward=miniGameReward(s,id);
 if(m.won.includes(id))return{status:'won',id,ready:false,reward,reason:'Награда получена сегодня',tries};
 if(active?.id===id)return{status:'active',id,ready:true,reward,reason:'Продолжить',tries,active};
 if(active)return{status:'other',id,ready:false,reward,reason:'Сначала закончи занятие',tries};
 if(tries>=MINI_GAME_ATTEMPTS)return{status:'limit',id,ready:false,reward,reason:'Попытки на сегодня закончились',tries};
 if(retry>0)return{status:'cooldown',id,ready:false,reward,reason:'Следующая попытка через '+Math.ceil(retry/1000)+' с',retry,tries};
 return{status:'ready',id,ready:true,reward,reason:'Можно играть',tries};
}
// Hub uses one line, not a second menus system.
export function miniGameStatus(s,now=Date.now()){
 const unlocked=miniGamesUnlocked(s),options=miniGameIds.map(id=>({...miniGames[id],...miniGameAvailability(s,id,now)})),next=options.find(x=>x.status==='active')||options.find(x=>x.status==='ready')||null;
 return{unlocked,ready:!!next,id:next?.id||null,next,reward:next?.reward||0,done:options.filter(x=>x.status==='won').length,options,label:next?(next.title+' · '+next.reward+' монет'):!unlocked?'После первого заказа':options.every(x=>x.status==='won')?'Все награды на сегодня получены':'Следующие попытки скоро'};
}
const hash=v=>{let x=v|0;x^=x>>>16;x=Math.imul(x,0x7feb352d);x^=x>>>15;x=Math.imul(x,0x846ca68b);return (x^(x>>>16))>>>0;};
function rnd(seed,i){return hash((seed+Math.imul(i+1,0x9e3779b9))|0)/4294967296;}
function shuffled(list,seed){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd(seed,i)*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function startMiniGame(s,id,now=Date.now()){
 const status=miniGameAvailability(s,id,now);if(status.status==='active')return status.active;if(status.status!=='ready')return false;
 const m=ensureMiniGames(s,now),attempt=(m.attempts[id]||0)+1,i=cityIndex(s),base=s.rankChallenge?.seed??hash(m.day*2311+i*313);
 const seed=hash(base+Math.imul(m.day,731)+Math.imul(miniGameIds.indexOf(id)+1,1297)+Math.imul(attempt,1927)+i*409);
 m.attempts[id]=attempt;m.lastStart[id]=now;m.active={id,city:city(s),day:m.day,seed,started:now,attempt,cityIndex:i};
 recordCommand('startMiniGame',[id]);return m.active;
}
export function cancelMiniGame(s,now=Date.now()){
 const m=ensureMiniGames(s,now);if(!m.active)return false;m.active=null;recordCommand('cancelMiniGame',[]);return true;
}
export const PACK_IDS=['test','marker','fly','ekomilk','scan','kb-e945e541f1bc','kb-2942be1bac59','kb-60e1082571ae','kb-d46b5f155d79','kb-25aab1567f3a','kb-bef51ffdcb68','kb-a401d68230cc'];
const localPackPool=PACK_IDS.filter(id=>shopProducts.some(p=>p.id===id&&(p.image||p.photo)));
export const CARE_POINTS=[{x:48,y:29},{x:69,y:24},{x:78,y:35},{x:53,y:41},{x:66,y:48},{x:82,y:45}];
export const LOAD_MAX_MS=1800;
export function miniGamePlan(active){
 if(!active||!isId(active.id)||!Number.isSafeInteger(active.seed))return null;
 const id=active.id,seed=active.seed,cfg=miniGames[id];
 let rounds=[];
 if(id==='load')rounds=Array.from({length:cfg.target},(_,i)=>{const center=850+Math.floor(rnd(seed,i)*480),tolerance=190-i*18;return{min:center-tolerance,max:center+tolerance,volume:Math.round(center/LOAD_MAX_MS*100)};});
 if(id==='care')rounds=shuffled([0,1,2,3,4,5],seed).slice(0,cfg.target).map((zone,i)=>({zone,direction:rnd(seed+5,i)>.5?1:-1}));
 if(id==='pack'){const targets=shuffled(localPackPool,seed).slice(0,cfg.target);rounds=targets.map((target,i)=>{const other=shuffled(localPackPool.filter(x=>x!==target),seed+i*103+17).slice(0,2);return{target,choices:shuffled([target,...other],seed+i*313+41)};});}
 return{id,rounds,target:cfg.target,maxProof:cfg.maxProof,seed};
}
// Proof events are quantized actual pointer gestures, not arbitrary skill scores.
// A syntactically valid miss consumes an attempt. A forged unexpected item/zone,
// impossible timing, or attempts after success are rejected outright.
export function inspectMiniProof(plan,proof){
 const bad={valid:false,complete:false,failed:true,correct:0,errors:0,elapsed:0};
 if(!plan||!Array.isArray(proof)||proof.length>plan.maxProof)return bad;
 let correct=0,errors=0,elapsed=0;
 const msOk=t=>Number.isInteger(t)&&t>=80&&t<=5000;
 for(const p of proof){
  if(correct>=plan.target)return bad;
  const round=plan.rounds[correct];if(!round)return bad;let ok=false;
  if(plan.id==='load'){
   if(!Number.isInteger(p)||p<80||p>2400)return bad;elapsed+=p;ok=p>=round.min&&p<=round.max;
  }else if(plan.id==='care'){
   if(!Array.isArray(p)||p.length!==5||p[0]!==round.zone||![1,-1].includes(p[1])||!msOk(p[2])||!Number.isInteger(p[3])||p[3]<0||p[3]>100||!Number.isInteger(p[4])||p[4]<0||p[4]>100)return bad;
   elapsed+=p[2];ok=p[1]===round.direction&&p[2]>=150&&p[2]<=2700&&p[3]>=16&&p[4]<=30;
  }else if(plan.id==='pack'){
   if(!Array.isArray(p)||p.length!==3||!round.choices.includes(p[0])||!msOk(p[1])||!Number.isInteger(p[2])||p[2]<0||p[2]>100)return bad;
   elapsed+=p[1];ok=p[0]===round.target&&p[1]>=150&&p[2]>=12;
  }else return bad;
  if(ok)correct++;else errors++;
 }
 return{valid:true,complete:correct===plan.target,failed:correct<plan.target&&proof.length>=plan.maxProof,correct,errors,elapsed};
}
export function finishMiniGame(s,id,proof,now=Date.now()){
 const m=ensureMiniGames(s,now),a=m.active;if(!a||a.id!==id||a.city!==city(s)||a.day!==day(now)||m.won.includes(id)||a.attempt!==m.attempts[id]||!miniGamesUnlocked(s))return 0;
 const plan=miniGamePlan(a),result=inspectMiniProof(plan,proof),elapsed=now-a.started;
 // All rounds must be reproducible, and completion must take actual server time.
 // A small 450 ms tolerance covers client/server transport gaps.
 if(!result.valid||!result.complete||elapsed<Math.max(2000,result.elapsed-450)||elapsed>MINI_GAME_MS)return 0;
 const reward=miniGameReward(s,id,result.errors,a.cityIndex);m.won.push(id);m.active=null;m.total=Math.min(1e9,(m.total||0)+1);
 s.money+=reward;s.earned+=reward;addXP(s,5);if(s.campaign?.stats)s.campaign.stats.gamesWon=(s.campaign.stats.gamesWon||0)+1;
 recordCommand('finishMiniGame',[id,proof]);return reward;
}
