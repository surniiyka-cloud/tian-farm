import test from 'node:test';
import assert from 'node:assert/strict';
import {freshRanked,applyRankedCommands} from '../dist/ranked-engine.mjs';
import {restore} from '../dist/game.mjs';
import {beginCommands,endCommands} from '../dist/command-capture.mjs?v=241';
import {processingStage,processingStatus,startProcessing,collectProcessing,sellLocalMarket,localMarketStatus,marketIndex,localMarketDay,cleanProcessing} from '../dist/processing-market.mjs';
const now=Date.UTC(2026,11,25,10);
function farm(){
 const s=freshRanked(now);s.tutorial={version:1,dismissed:true,finished:true,feed:true,water:true,map:true};
 Object.assign(s.levels,{cow:2,barn:1,cooler:1,lab:0,milker:1});s.production.raw=40;s.production.cooled=100;s.milk=30;s.last=now;return s;
}
test('processing unlocks stepwise, and timer/inputs/commands are authoritative',()=>{
 const s=farm();s.tutorial={version:1,finished:false,dismissed:false,feed:false,water:false,map:false};
 assert.equal(processingStage(s),0);assert.equal(startProcessing(s,'yogurt',now),false);
 s.tutorial.finished=true;assert.equal(processingStage(s),1);assert.equal(startProcessing(s,'butter',now),false);
 s.levels.cooler=2;assert.equal(processingStage(s),2);assert.equal(startProcessing(s,'cheese',now),false);
 s.levels.lab=1;assert.equal(processingStage(s),3);
 beginCommands();assert.equal(startProcessing(s,'invalid',now),false);assert.equal(startProcessing(s,'yogurt',now),true);
 assert.equal(s.production.cooled,88);assert.equal(startProcessing(s,'butter',now),false);assert.equal(collectProcessing(s,now+34999),false);
 assert.deepEqual(endCommands(),[{kind:'startProcessing',args:['yogurt']}]);
 beginCommands();assert.deepEqual(collectProcessing(s,now+35000),{id:'yogurt',units:4});assert.equal(collectProcessing(s,now+35001),false);
 assert.deepEqual(endCommands(),[{kind:'collectProcessing',args:[]}]);assert.equal(processingStatus(s,now+35001).stock.yogurt.count,4);
});
test('weighted inventory, per-city quota, and market day prevent repeated payouts',()=>{
 const s=farm();s.levels.cooler=2;s.levels.lab=1;
 let t=now;for(let i=0;i<5;i++){assert.equal(startProcessing(s,'yogurt',t),true);t+=35000;assert.ok(collectProcessing(s,t));}
 assert.equal(processingStatus(s,t).stock.yogurt.count,20);const before=s.money,cityRevenue=s.network.revenue.kirov||0;
 const quote=localMarketStatus(s,t).items.find(x=>x.id==='yogurt');assert.equal(quote.amount,16);
 assert.equal(sellLocalMarket(s,'yogurt',t),quote.reward);assert.equal(s.money,before+quote.reward);assert.equal(s.network.revenue.kirov,cityRevenue+quote.reward);
 assert.equal(processingStatus(s,t).stock.yogurt.count,4);assert.equal(sellLocalMarket(s,'yogurt',t),0);
 assert.equal(sellLocalMarket(s,'yogurt',t+86400000)>0,true);assert.equal(processingStatus(s,t+86400000).stock.yogurt.count,0);
 const d=localMarketDay(now),a=marketIndex('kirov',d);assert.deepEqual(a,marketIndex('kirov',d));assert.notDeepEqual(a,marketIndex('kirov',d+1));
 assert.equal(Object.values(a).every(v=>v>=88&&v<=125),true);
 s.network.active='kazan';assert.equal(localMarketStatus(s,t).items.find(x=>x.id==='yogurt').remaining,16);assert.equal(processingStatus(s,t).stock.yogurt.count,0);
});
test('processing state restored exactly, invalid jobs sanitized and ranked commands cannot forge proceeds',()=>{
 const s=farm();assert.equal(startProcessing(s,'yogurt',now),true);const raw=JSON.stringify(s),r=restore(raw,now+1000).state;
 assert.equal(r.processing.cities.kirov.job.id,'yogurt');assert.equal(collectProcessing(r,now+1000),false);
 assert.ok(collectProcessing(r,now+35000));assert.equal(r.processing.cities.kirov.stock.yogurt.count,4);
 const cleaned=cleanProcessing({cities:{kirov:{job:{id:'cheese',started:1,finish:2,basis:10000000},stock:{yogurt:{count:100000,basis:1}},market:{day:1,sold:{raw:1000000}}},bogus:{}}});
 assert.equal(cleaned.cities.kirov.job,null);assert.equal(cleaned.cities.kirov.stock.yogurt.count,24);assert.equal(cleaned.cities.kirov.market.sold.raw,42);assert.equal(cleaned.cities.bogus,undefined);
 const q=farm();let step=applyRankedCommands(q,[{kind:'startProcessing',args:['yogurt',1]},{kind:'collectProcessing',args:[]},{kind:'sellLocalMarket',args:['yogurt',999999]}],now);
 assert.deepEqual(step.results,[true,false,false]);assert.equal(step.state.processing.cities.kirov.job.finish,now+35000);
 step=applyRankedCommands(step.state,[{kind:'collectProcessing',args:[]},{kind:'sellLocalMarket',args:['yogurt',999999]},{kind:'sellLocalMarket',args:['yogurt']}],now+35000);
 assert.deepEqual(step.results,[true,true,false]);assert.equal(step.state.processing.cities.kirov.stock.yogurt.count,0);
});
