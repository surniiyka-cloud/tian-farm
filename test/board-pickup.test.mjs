import test from 'node:test';
import assert from 'node:assert/strict';
import {freshRanked,applyRankedCommands} from '../supabase/functions/farm-game/ranked-engine.mjs';
import {boardOrders,startBoardPickup,activeBoardPickup,boardTransportBusy,dailyOrderStatus,settleBoardPickups,cleanBoard} from '../supabase/functions/farm-game/order-board.mjs';
import {boardPickupVisual} from '../dist/board-pickup-visual.mjs';
const now=Date.UTC(2026,11,25,12);
function sample(){const s=freshRanked(now);s.tutorial={finished:true,dismissed:true};s.network.unlocked=['kirov','kazan'];s.network.active='kazan';Object.assign(s.levels,{cow:4,cooler:2,milker:2,lab:2});s.production.raw=40;s.production.cooled=50;s.milk=50;return s;}
test('ordinary buyer reserves stock and quota, pays once only after the actual route finishes',()=>{
 const s=sample(),money=s.money,orders=s.orders,stock=s.production.raw+s.production.cooled+s.milk;
 const a=applyRankedCommands(s,[{kind:'startBoardPickup',args:[0]}],now);assert.equal(a.results[0],true);
 const p=activeBoardPickup(a.state,now);assert.ok(p);assert.equal(p.vehicle,'van');assert.equal(a.state.money,money);assert.equal(a.state.orders,orders);assert.equal(dailyOrderStatus(a.state,now).used,1);assert.equal(a.state.production.raw+a.state.production.cooled+a.state.milk,stock-p.milk);
 const b=applyRankedCommands(a.state,[{kind:'startBoardPickup',args:[1]}],now+1000);assert.equal(b.results[0],false);assert.equal(b.state.money,money);
 const c=applyRankedCommands(b.state,[],p.finished);assert.equal(c.state.money,money+p.reward);assert.equal(c.state.orders,orders+1);assert.equal(c.state.network.orders.kazan,1);assert.equal(activeBoardPickup(c.state,p.finished),null);
 const d=applyRankedCommands(c.state,[],p.finished+1000);assert.equal(d.state.money,c.state.money);assert.equal(d.state.orders,c.state.orders);
});
test('inactive farm receives its own payout; vehicle type and rear loading choreography are distinct',()=>{
 const s=sample(),p=startBoardPickup(s,3,now);assert.ok(p);assert.equal(p.vehicle,'tanker');
 assert.ok(boardTransportBusy(s,now));const city={theme:'volga',index:1};
 assert.equal(boardPickupVisual(p,city,p.started).phase,'arriving');const walk=boardPickupVisual(p,city,p.arrived+(p.loaded-p.arrived)*.70);assert.equal(walk.phase,'loading');assert.ok(walk.worker.carrying);assert.ok(walk.doorOpen>.9);assert.equal(boardPickupVisual(p,city,p.loaded).phase,'departing');assert.equal(boardPickupVisual(p,city,p.finished),null);
 s.network.active='kirov';const completed=settleBoardPickups(s,p.finished);assert.equal(completed.length,1);assert.equal(completed[0].city,'kazan');assert.equal(s.network.orders.kirov,0);assert.equal(s.network.orders.kazan,1);assert.deepEqual(settleBoardPickups(s,p.finished+1000),[]);
});
test('training supplies are paid immediately but animate; no duplicate reward when the truck departs',()=>{
 const s=freshRanked(now);s.levels.cow=1;s.collected=5;s.taps=1;s.earned=10;s.network.revenue.kirov=10;s.tutorial={version:1,dismissed:false,finished:false,feed:true,water:true,map:false};s.production.feed=s.production.water=100;s.production.raw=5;
 const o=boardOrders(s,now).find(o=>o.training);assert.ok(o);const money=s.money;
 const a=applyRankedCommands(s,[{kind:'startBoardPickup',args:[o.id]}],now);assert.equal(a.results[0],true);
 const p=activeBoardPickup(a.state,now);assert.ok(p.paid);assert.equal(a.state.money,money+o.reward);const after=applyRankedCommands(a.state,[],p.finished);assert.equal(after.state.money,a.state.money);assert.equal(after.state.orders,a.state.orders);
});
