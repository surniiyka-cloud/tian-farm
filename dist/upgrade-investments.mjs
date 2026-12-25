import {cityIndex,objectStage,hasVisualTransition} from './farm-rules.mjs?v=2421';
const ids=new Set(['cow','barn','milker','cooler','lab','staff','care','pen','feeder','drinker','territory']);
const firstConstruction=new Set(['cow','barn','milker','cooler','lab','staff','care']);
export function cleanInvestments(raw){
 const out={};
 for(const [city,items] of Object.entries(raw||{})){
  if(!/^[a-z]{3,15}$/.test(city)||!items||typeof items!=='object')continue;
  const row={};for(const [id,p] of Object.entries(items))if(ids.has(id)&&Number.isInteger(p?.level)&&p.level>=0&&p.level<=100&&Number.isInteger(p?.paid)&&p.paid>0&&p.paid<=6)row[id]={level:p.level,paid:p.paid};
  if(Object.keys(row).length)out[city]=row;
 }
 return out;
}
export function upgradeCycle(id,level,city){
 let from=0,next=null;
 for(let n=1;n<=Math.min(level,100);n++)if(hasVisualTransition(id,n-1,n,city))from=n;
 for(let n=level+1;n<=100;n++)if(hasVisualTransition(id,n-1,n,city)){next=n;break;}
 const first=firstConstruction.has(id)&&level===0;
 const installments=next===level+1&&!first?4+Math.floor(city/7):1;
 const exponent=level===0?0:next!==null?(firstConstruction.has(id)?1:0):Math.max(0,level-from)+(firstConstruction.has(id)?1:0);
 return{from,next,installments,exponent,first,stage:objectStage(id,level,city)};
}
export function investmentPlan(s,id){
 const level=s.levels[id]||0,city=cityIndex(s),cycle=upgradeCycle(id,level,city),cityId=s.network?.active||'kirov',saved=s.upgradeInvestments?.[cityId]?.[id];
 const paid=cycle.installments>1&&saved?.level===level?Math.min(cycle.installments-1,saved.paid):0;
 return {...cycle,level,city,cityId,paid,final:cycle.installments>1&&paid===cycle.installments-1,multiplier:2.5+Math.floor(city/6)*.25};
}
export function recordInvestment(s,id,plan){
 s.upgradeInvestments??={};const row=s.upgradeInvestments[plan.cityId]??={};
 if(plan.installments===1||plan.final){delete row[id];return true;}
 row[id]={level:plan.level,paid:plan.paid+1};return false;
}
export function investmentProgress(s,id){
 const q=investmentPlan(s,id),{stage,level,next,from,paid,first,installments,city}=q;
 if(first)return {stage,percent:0,label:'Первое строительство',final:false,paid:0,steps:1};
 if(next===null)return{stage,percent:100,label:'Максимальный облик',final:false,paid:0,steps:0};
 const steps=4+Math.floor(city/7)+(next-from-1),done=Math.max(0,level-from)+paid;
 return {stage,percent:Math.min(99,Math.round(done/steps*100)),label:q.final?'Финальный платёж · новый облик':`Облик · ${done} / ${steps} вложений`,final:q.final,paid,steps:installments,done,total:steps};
}

// Investments improve performance immediately; completed levels alone govern
// physical quantities, unlocks, ranking and model changes.
export function effectiveUpgrade(s,id){
 const level=s.levels[id]||0;if(s.rulesRevision!==3)return level;
 const city=s.network?.active||'kirov',saved=s.upgradeInvestments?.[city]?.[id];
 if(!saved||saved.level!==level||saved.paid<=0)return level;
 const q=investmentPlan(s,id);return level+q.paid/q.installments;
}
// Preserve established early-game increments, then taper instead of stalling.
export function progressBonus(level,step,limit,extra=limit*.5){
 const n=Math.max(0,level),threshold=limit/step;
 return n<=threshold?n*step:limit+extra*(1-1/(1+(n-threshold)*step/Math.max(.001,extra)));
}
