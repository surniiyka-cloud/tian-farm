import {cityIndex} from './farm-rules.mjs?v=2421';
import {bookBonuses} from './catalog.mjs?v=2421';
// A local, fictional farm economy: sow -> harvest -> mix feed -> care -> milk -> sell.
export const crops={grain:{id:'grain',name:'Пшеница',seconds:14,yield:4,seed:'grain',icon:'🌾'},clover:{id:'clover',name:'Клевер',seconds:23,yield:5,seed:'clover',icon:'☘️'}};
const int=(n,max=1e9)=>Number.isFinite(n)?Math.min(max,Math.max(0,Math.floor(n))):0;
export const freshPlay=()=>({version:1,grain:2,clover:2,feed:5,plots:[],mixer:0,feedQueue:[],market:[],harvested:0,crafted:0,sold:0});
export function cleanPlay(raw){if(raw?.version!==1)return freshPlay();const p=freshPlay();for(const k of ['grain','clover','feed','harvested','crafted','sold'])p[k]=int(raw[k]);p.mixer=int(raw.mixer,4);p.plots=Array.isArray(raw.plots)?raw.plots.slice(0,6).map(v=>({crop:crops[v?.crop]?v.crop:null,until:v?.crop?int(v.until,1e15):0})):[];p.feedQueue=Array.isArray(raw.feedQueue)?raw.feedQueue.slice(0,4).map(v=>({until:int(v?.until,1e15),amount:int(v?.amount,20)})).filter(v=>v.amount>0):[];p.market=Array.isArray(raw.market)?raw.market.slice(0,3).map(v=>({until:int(v?.until,1e15),amount:int(v?.amount,100000000),value:int(v?.value,1e12),grade:['raw','chilled','certified','grain','clover'].includes(v?.grade)?v.grade:'raw'})).filter(v=>v.amount&&v.value):[];return p;}
export function ensurePlay(s){const n=s.network;if(!n)return freshPlay();n.play??={};n.play[n.active]??=freshPlay();n.xp=int(n.xp);return n.play[n.active];}
export function addXP(s,n){if(s.network)s.network.xp=int((s.network.xp||0)+Math.max(n,Math.round(n*(1+bookBonuses(s).xp))));}
export const plotPrice=p=>Math.floor(25*1.50**p.plots.length);
export const mixerPrice=p=>Math.floor(65*2**p.mixer);
export function buyPlot(s){const p=ensurePlay(s),cost=plotPrice(p);if(!s.levels.cow||p.plots.length>=6||s.money<cost)return false;s.money-=cost;p.plots.push({crop:null,until:0});addXP(s,4);return true;}
export function buyMixer(s){const p=ensurePlay(s),cost=mixerPrice(p);if(p.plots.length<1||p.mixer>=4||s.money<cost)return false;s.money-=cost;p.mixer++;addXP(s,8);return true;}
export function plant(s,index,id,now=Date.now()){const p=ensurePlay(s),plot=p.plots[index],c=crops[id];if(!plot||plot.crop||!c||p[id]<1)return false;p[id]--;plot.crop=id;plot.until=now+c.seconds*1000;return true;}
export function harvest(s,index,now=Date.now()){const p=ensurePlay(s),plot=p.plots[index];if(!plot?.crop||now<plot.until)return null;const c=crops[plot.crop];p[plot.crop]+=c.yield;p.harvested+=c.yield;plot.crop=null;plot.until=0;addXP(s,c.yield);return c;}
export function queueFeed(s,id='grain',now=Date.now()){const p=ensurePlay(s);if(!p.mixer||p.feedQueue.length>=p.mixer+1||!crops[id]||p[id]<3)return false;p[id]-=2;const last=p.feedQueue.at(-1),until=Math.max(now,last?.until||now)+9000;p.feedQueue.push({until,amount:id==='clover'?4:3});return true;}
export function collectFeed(s,now=Date.now()){const p=ensurePlay(s);let n=0;while(p.feedQueue[0]?.until<=now){n+=p.feedQueue.shift().amount;}if(n){p.feed+=n;p.crafted+=n;addXP(s,n*2);}return n;}
export function buyFeed(s){const p=ensurePlay(s);if(s.money<7)return false;s.money-=7;p.feed+=3;return true;}
export function emergencyFeed(s){const p=ensurePlay(s);if(p.feed>0||s.money>=7)return false;p.feed=1;return true;}
export function useFeed(s){const p=ensurePlay(s);if(p.feed<1)return false;p.feed--;return true;}
export function marketList(s,grade,amount,now=Date.now()){
 const p=ensurePlay(s);if(p.market.length>=3||!Number.isInteger(amount)||amount<1)return false;
 let available,unit;
 if(grade==='grain'||grade==='clover'){available=Math.max(0,p[grade]-1);unit=grade==='grain'?3:4;if(available<amount)return false;p[grade]-=amount;}
 else {const prod=s.production;const config={raw:[prod,'raw',2],chilled:[prod,'cooled',3+Math.min(3,Math.floor(s.levels.cooler/4))],certified:[s,'milk',5+Math.min(12,s.levels.lab)+Math.min(4,(s.campaign?.owned||[]).filter(x=>['test','ekomilk','scan'].includes(x)).length)]}[grade];if(!config)return false;const [obj,key,price]=config;if((obj?.[key]||0)<amount)return false;obj[key]-=amount;unit=price;}
 if(s.rulesRevision===3&&!['grain','clover'].includes(grade))unit=Math.round(unit*Math.pow(1.14,cityIndex(s)));const bonus=bookBonuses(s);p.market.push({grade,amount,value:Math.ceil(amount*unit*1.22*(1+bonus.sale)*(grade==='certified'?1+bonus.premium:1)),until:now+12000});return true;
}
export function claimMarket(s,now=Date.now()){const p=ensurePlay(s),ready=p.market.filter(o=>o.until<=now);const value=ready.reduce((a,o)=>a+o.value,0);if(!value)return 0;p.market=p.market.filter(o=>o.until>now);s.money+=value;s.earned+=value;p.sold+=ready.length;addXP(s,ready.length*3);return value;}
