import test from 'node:test';
import assert from 'node:assert/strict';
import {freshRanked,applyRankedCommands,advanceRanked} from '../supabase/functions/farm-game/ranked-engine.mjs';
import {tutorialStep} from '../supabase/functions/farm-game/tutorial-core.mjs';
import {economyPrice} from '../supabase/functions/farm-game/economy.mjs';
import {milkingCycle} from '../supabase/functions/farm-game/production.mjs';
import {boardOrders} from '../supabase/functions/farm-game/order-board.mjs';
import {pullFraction} from '../dist/milking-ui.mjs';
test('the first two batches fund the whole tutorial, only once',()=>{
 let now=Date.UTC(2026,11,24,12),s=freshRanked(now);
 function run(kind,...args){const result=applyRankedCommands(s,[{kind,args}],now);s=result.state;return result.results[0];}
 function advance(ms){now+=ms;s=advanceRanked(s,now);}
 assert.equal(s.money,30);assert.ok(run('buyEconomic','cow'));assert.equal(milkingCycle(s),5);assert.ok(run('milkBatch'));assert.equal(s.production.raw,5);assert.equal(run('milkBatch'),false);assert.ok(run('sellMarket'));assert.equal(s.money,10);
 for(let i=0;i<5&&(!s.tutorial.feed||!s.tutorial.water);i++){for(const k of ['feed','water'])if(s.production[k]<100)run('refillCare',k,10);advance(200);}
 assert.equal(tutorialStep(s),'order');advance(5000);assert.ok(run('milkBatch'));
 const order=boardOrders(s,now).find(o=>o.training);assert.equal(order.milk,5);assert.equal(order.reward,100);assert.ok(order.ready);assert.equal(run('discardBoard',order.id),false);assert.ok(run('fulfillBoard',order.id));assert.equal(s.money,110);assert.equal(run('fulfillBoard',order.id),false);assert.equal(boardOrders(s,now).some(o=>o.training),false);
 for(const [id,cost] of [['barn',25],['milker',35],['cooler',45]]){assert.equal(economyPrice(s,id),cost);assert.ok(run('buyEconomic',id));}
 assert.equal(s.money,5);assert.equal(tutorialStep(s),'map');assert.ok(run('tutorialMap'));assert.ok(run('tutorialFinish'));assert.ok(economyPrice(s,'barn')>25);assert.equal(milkingCycle(s),10);assert.equal(boardOrders(s,now+86400000).some(o=>o.training),false);
});
test('manual drag needs actual downward travel, not a click',()=>{assert.equal(pullFraction(100,100),0);assert.equal(pullFraction(100,80),0);assert.equal(pullFraction(100,122),.5);assert.equal(pullFraction(100,144),1);assert.equal(pullFraction(100,180),1);});
