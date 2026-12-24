import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,restore} from '../dist/game.mjs';
import {ensureEconomy,marketUnitPrices,sellMarket} from '../dist/economy.mjs';
import {ensureNetwork} from '../dist/network.mjs';
import {ensureRules} from '../dist/farm-rules.mjs';
import {ensureCampaign,buyProduct} from '../dist/campaign.mjs';
import {ensureProduction,ensureSensorEconomy,refillTests,SENSOR_PACK_SIZE,testKitPrice,prepareLabSample,startLab,runLabCheck,advanceProduction,releaseLab,isolateLab,labDuration,canAutoLab,cancelLabSample} from '../dist/production.mjs';
import {planContract} from '../dist/special-orders.mjs';
import {productById,productPrice,bonusLabel,bookBonuses} from '../dist/catalog.mjs';
const date=Date.UTC(2026,11,24,10);
function farm(){const s=fresh(date);ensureEconomy(s,true);ensureNetwork(s);ensureRules(s);ensureCampaign(s,date);ensureSensorEconomy(s,true);s.money=10000;s.levels.cow=4;s.levels.barn=1;s.levels.milker=1;s.levels.cooler=1;s.levels.lab=1;s.production.cooled=60;return s;}
test('4Sensor is a single repeatable consumable purchase with 10 tests and city-scaled substantial shared price',()=>{
 const s=farm(),p=ensureProduction(s);assert.equal(p.tests,0);assert.equal(testKitPrice(s),220);assert.equal(productPrice(s,productById('test')),220);assert.match(bonusLabel(productById('test')),/10 игровых/);
 let prev=s.money;assert.ok(buyProduct(s,'test'));assert.equal(prev-s.money,220);assert.equal(p.tests,SENSOR_PACK_SIZE);assert.ok(!s.campaign.owned.includes('test'));
 prev=s.money;assert.ok(buyProduct(s,'test'));assert.equal(prev-s.money,220);assert.equal(p.tests,20);
 s.money=1;assert.equal(refillTests(s),false);assert.equal(p.tests,20);
 s.network.active='kazan';assert.ok(testKitPrice(s)>220);
});
test('manual 4Sensor sequence needs one test but not either analyzer; result waits for user release',()=>{
 const s=farm(),p=s.production;s.campaign.owned.push('ekomilk','scan');assert.equal(startLab(s),false);assert.ok(buyProduct(s,'test'));assert.ok(startLab(s));assert.equal(p.tests,10);assert.equal(runLabCheck(s,'test'),false);assert.ok(prepareLabSample(s));assert.equal(runLabCheck(s,'ekomilk'),false);assert.ok(runLabCheck(s,'test'));assert.equal(p.tests,9);assert.equal(runLabCheck(s,'test'),false);advanceProduction(s,labDuration(s)+1);assert.equal(s.milk,0);assert.equal(releaseLab(s),60);assert.equal(s.milk,60);assert.ok(sellMarket(s)>60);
});
test('prepared sample may be cancelled without wasting tests; conditional signal is isolated',()=>{
 const s=farm(),p=s.production;buyProduct(s,'test');assert.ok(startLab(s));assert.ok(prepareLabSample(s));assert.ok(cancelLabSample(s));assert.equal(p.tests,10);assert.equal(p.cooled,60);p.batches=6;startLab(s);prepareLabSample(s);runLabCheck(s,'test');assert.equal(p.tests,9);advanceProduction(s,labDuration(s)+1);assert.equal(p.lab.blocked,true);assert.equal(releaseLab(s),0);assert.equal(isolateLab(s),60);
});
test('automatic 4Sensor starts in a built laboratory and stops at empty inventory, without buying anything',()=>{
 const s=farm(),p=s.production;p.tests=1;p.autoTest=true;assert.equal(canAutoLab(s),true);const before=s.money;advanceProduction(s,30);assert.equal(p.tests,0);assert.ok(s.milk>0);assert.equal(s.money,before);assert.equal(p.lab,null);
});
test('old paid inventory and existing tests survive migration, no duplicate requirement; future contracts check actual stock',()=>{
 const s=farm(),p=s.production;delete p.sensorStockVersion;p.tests=17;s.campaign.owned.push('test');ensureSensorEconomy(s);assert.equal(p.tests,17);assert.equal(bookBonuses(s).premium,0);s.last=date;const r=restore(JSON.stringify(s),date).state;assert.equal(r.production.tests,17);assert.equal(r.production.sensorStockVersion,1);
 s.production.tests=0;s.milk=0;assert.equal(planContract(s,date).grade,'chilled');s.production.tests=1;assert.equal(planContract(s,date).grade,'certified');
});
