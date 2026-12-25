import test from 'node:test';
import assert from 'node:assert/strict';
import {freshRanked} from '../dist/ranked-engine.mjs';
import {stockForecast,stockDestination,stockRecommendation,stockReadiness} from '../dist/stock-workbench.mjs';
import {shopProducts,productById} from '../dist/catalog.mjs';
import {buyProduct} from '../dist/campaign.mjs';
import {productionSize,milkingCycle} from '../dist/production.mjs';
import {setLoadout,managementScenarioBonus} from '../dist/farm-management.mjs';
const farm=()=>{const s=freshRanked(Date.now());s.money=100000;s.levels={cow:4,barn:3,milker:2,cooler:2,lab:2,pen:2,staff:2,care:2,feeder:1,drinker:1,territory:1};s.tutorial={finished:true};s.production.tests=1;return s;};
test('warehouse forecasts are pure, all stocked products have real measurable or percentage effects',()=>{
 const s=farm(),before=JSON.stringify(s);
 for(const p of shopProducts){const f=stockForecast(s,p);assert.ok(f.label&&f.before&&f.after,p.id);assert.ok(!/NaN|Infinity|undefined/.test(f.before+f.after),p.id);}
 assert.equal(JSON.stringify(s),before);
});
test('recommendation follows actual need for 4Sensor and goes to lab only after construction',()=>{
 const s=farm(),p=productById('test');assert.equal(stockRecommendation(s).id,'test');assert.equal(stockDestination(s,p)[0],'lab');assert.ok(stockForecast(s,p).after.includes('11'));
 s.levels.lab=0;assert.notEqual(stockRecommendation(s)?.id,'test');assert.equal(stockDestination(s,p)[0],'upgrades');assert.ok(stockReadiness(s,p));
});
test('actual upgrade effects and existing authoritative loadout are both effective',()=>{
 const s=farm(),yieldItem=shopProducts.find(p=>p.effect==='yield'),cycleItem=shopProducts.find(p=>p.effect==='cycle'),initial=productionSize(s),cycle=milkingCycle(s);
 assert.ok(buyProduct(s,yieldItem.id));assert.ok(productionSize(s)>initial);assert.ok(buyProduct(s,cycleItem.id));assert.ok(milkingCycle(s)<cycle);
 assert.ok(setLoadout(s,[yieldItem.id,cycleItem.id]));assert.equal(managementScenarioBonus(s,'milking',yieldItem.id),.08);
 assert.equal(stockForecast(s,yieldItem).active,true);
 assert.equal(setLoadout(s,[yieldItem.id,cycleItem.id,'marker']),false);
});
