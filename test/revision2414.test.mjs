import test from 'node:test';
import assert from 'node:assert/strict';
import {freshRanked,applyRankedCommands,advanceRanked} from '../supabase/functions/farm-game/ranked-engine.mjs';
import {economyPrice,territoryBonus} from '../supabase/functions/farm-game/economy.mjs';
import {productionSize,milkingCycle,coolingTime,labDuration,feederSaving,drinkerSaving,careInterval} from '../supabase/functions/farm-game/production.mjs';
import {boardOrders} from '../supabase/functions/farm-game/order-board.mjs';
import {cities,cityRequirements} from '../supabase/functions/farm-game/network.mjs';
import {villagePlan,wildlifePaths} from '../dist/world-development.mjs';
import {dryTreePosition,outerForest,perimeterForest} from '../dist/landscape-layout.mjs';
import {penBounds} from '../dist/farm-rules.mjs';
const now=Date.UTC(2026,11,24,12);
const command=(kind,...args)=>({kind,args});
function sample(){const s=freshRanked(now);s.network.unlocked=['kirov','kazan'];s.network.active='kazan';s.tutorial={dismissed:true,finished:true};s.money=1000000;Object.assign(s.levels,{cow:2,barn:1,milker:1,cooler:1,lab:1,pen:1,staff:1,care:1,feeder:1,drinker:1,territory:1});s.production.auto=true;return s;}
test('initial economy and all eleven upgrade effects, including installments',()=>{
 const first=freshRanked(now);assert.equal(first.money,30);const start=applyRankedCommands(first,[command('buyEconomic','cow')],now);assert.equal(start.state.money,0);assert.equal(start.state.levels.cow,1);
 let s=sample();s.production.milkingLeft=8;
 const metrics={cow:productionSize,barn:productionSize,milker:s=>1/milkingCycle(s),cooler:s=>1/coolingTime(s),lab:s=>1/labDuration(s),pen:productionSize,staff:productionSize,care:s=>1/careInterval(s),feeder:feederSaving,drinker:drinkerSaving,territory:territoryBonus};
 for(const [id,metric] of Object.entries(metrics)){const before=metric(s),cost=economyPrice(s,id),money=s.money;const result=applyRankedCommands(s,[command('buyEconomic',id)],now);s=result.state;assert.equal(result.results[0],true,id);assert.equal(s.money,money-cost,id);assert.ok(metric(s)>before,id);}
 assert.ok(s.production.milkingLeft<8);
});
test('final installment is premium; following installment returns to ordinary price',()=>{
 let s=sample();const prices=[];for(let i=0;i<4;i++){prices.push(economyPrice(s,'milker'));s=applyRankedCommands(s,[command('buyEconomic','milker')],now).state;}
 assert.equal(prices[0],prices[1]);assert.equal(prices[1],prices[2]);assert.ok(prices[3]>prices[2]*2);assert.ok(economyPrice(s,'milker')<prices[3]);assert.equal(s.levels.milker,2);
});
test('orders and sale cannot repeat without fresh milk; one test per analysis',()=>{
 let s=sample();s.production.raw=95;const order=boardOrders(s,now)[0],money=s.money;let result=applyRankedCommands(s,[command('fulfillBoard',0),command('fulfillBoard',0)],now);s=result.state;assert.deepEqual(result.results,[true,false]);assert.equal(s.money,money);const pickupDone=now+23000;s=advanceRanked(s,pickupDone);assert.equal(s.money-money,order.reward);assert.equal(boardOrders(s,now+86400000)[0].done,false);
 s.production.raw=25;s.production.cooled=0;s.milk=0;result=applyRankedCommands(s,[command('sellMarket'),command('sellMarket')],pickupDone);s=result.state;assert.deepEqual(result.results,[true,false]);
 s.production.cooled=55;s.production.raw=0;s.production.tests=1;s.production.autoTest=false;s.production.milkingLeft=50;
 result=applyRankedCommands(s,[command('startSensorCheck'),command('startSensorCheck')],pickupDone);assert.deepEqual(result.results,[true,false]);assert.equal(result.state.production.tests,0);s=advanceRanked(result.state,pickupDone+12000);assert.ok(s.milk>0);assert.equal(s.production.lab,null);
});
test('city growth has stronger goals and village grows with grade',()=>{for(const city of cities){const b=penBounds(4),trees=outerForest(city,[],42);trees.push(...perimeterForest(city,trees));assert.ok(villagePlan(city,5).houses.length>villagePlan(city,0).houses.length);const paths=wildlifePaths(city,b,trees,dryTreePosition);assert.ok(paths.length>=3,city.id);for(const path of paths)for(const [x,z] of path)assert.ok(dryTreePosition(city,x,z,.7));}assert.ok(cityRequirements(19).revenueMultiplier>cityRequirements(2).revenueMultiplier);});
