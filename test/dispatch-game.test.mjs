import test from 'node:test';
import assert from 'node:assert/strict';
import {freshRanked} from '../supabase/functions/farm-game/ranked-engine.mjs';
import {quoteDispatch,startDispatch,claimDispatch,cleanDispatch,acceptCooperative,dispatchSummary} from '../supabase/functions/farm-game/dispatch-game.mjs';
import {dailyOrderStatus} from '../supabase/functions/farm-game/order-board.mjs';
const now=Date.UTC(2026,11,24,12),DAY=86400000;
function sample(){const s=freshRanked(now);s.tutorial={finished:true,dismissed:true};s.network.unlocked=['kirov','kazan'];s.network.active='kazan';Object.assign(s.levels,{cow:4,cooler:2,lab:1,staff:1});s.production.raw=40;s.production.cooled=50;s.milk=40;return s;}
test('route reserves the exact grade inventory and existing daily quota atomically, claims once when due',()=>{
 const s=sample(),money=s.money,orders=s.orders,q=quoteDispatch(s,[0,3,5],now);assert.ok(q.ready);
 const old=s.production.raw+s.production.cooled+s.milk,p=startDispatch(s,[0,3,5],now);assert.ok(p);
 assert.equal(s.production.raw+s.production.cooled+s.milk,old-q.milk);assert.equal(dailyOrderStatus(s,now).used,3);
 assert.equal(s.money,money);assert.equal(s.orders,orders);assert.equal(claimDispatch(s,p.arrival-1),0);
 assert.equal(startDispatch(s,[1,2],now),false);assert.deepEqual(cleanDispatch(s.dispatch),s.dispatch);
 assert.equal(claimDispatch(s,p.arrival),q.reward);assert.equal(s.money,money+q.reward);assert.equal(s.orders,orders+3);
 assert.equal(claimDispatch(s,p.arrival),0);assert.equal(dailyOrderStatus(s,now).used,3);
});
test('invalid duplicates and unavailable certified stock do not spend milk or quota',()=>{
 const s=sample(),before=s.production.raw+s.production.cooled+s.milk;
 assert.equal(startDispatch(s,[0,0],now),false);s.production.raw+=s.milk;s.milk=0;
 assert.equal(startDispatch(s,[0,5],now),false);assert.equal(s.production.raw+s.production.cooled+s.milk,before);
 assert.equal(dailyOrderStatus(s,now).used,0);
});
test('cooperative contract requires three distinct local delivery days',()=>{
 const s=sample();assert.equal(acceptCooperative(s,3,now),true);
 let total=0;for(let i=0;i<3;i++){const t=now+i*DAY;s.production.raw=80;s.production.cooled=70;s.milk=40;
 const p=startDispatch(s,[0,3],t);assert.ok(p);const reward=claimDispatch(s,p.arrival);assert.ok(reward>=p.reward);total+=reward;
 assert.equal(dispatchSummary(s,t).contract.progress,i+1);if(i===2)assert.ok(reward>p.reward);}
 assert.equal(dispatchSummary(s,now+2*DAY).contract.done,true);assert.ok(total>0);assert.equal(acceptCooperative(s,3,now+2*DAY),false);
});
