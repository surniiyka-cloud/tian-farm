import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,restore,sell,fulfill} from '../dist/game.mjs';
import {cities,ensureNetwork,cityStatus,cityProgress,travel,recordCityOrders,advanceNetwork,claimNetworkIncome} from '../dist/network.mjs';
import {advanceProduction,needsManualCheck,runLabCheck,isolateLab,storedMilk} from '../dist/production.mjs';
test('Kirov starts the campaign, Moscow is the final chapter, cities open in order',()=>{
 const s=fresh(50);ensureNetwork(s);assert.equal(cities[0].id,'kirov');assert.equal(cities.at(-1).id,'moscow');assert.equal(cities.length,20);
 assert.equal(cityStatus(s,'kazan'),'locked');assert.equal(travel(s,'moscow'),false);
 s.levels.cow=2;recordCityOrders(s,1);assert.equal(cityStatus(s,'kazan'),'available');assert.ok(travel(s,'kazan'));assert.equal(s.network.active,'kazan');assert.equal(s.network.farms.kirov.levels.cow,2);assert.equal(cityStatus(s,'ufa'),'locked');
 s.levels.cow=3;assert.ok(travel(s,'kirov'));assert.equal(s.levels.cow,2);assert.ok(travel(s,'kazan'));assert.equal(s.levels.cow,3);
});
test('inactive farm development and income survive a save and reload',()=>{
 const s=fresh(50);ensureNetwork(s);s.levels.cow=3;recordCityOrders(s,1);travel(s,'kazan');advanceNetwork(s,60);
 const loaded=restore(JSON.stringify(s),50).state;assert.equal(loaded.network.active,'kazan');assert.equal(loaded.network.farms.kirov.levels.cow,3);assert.ok(claimNetworkIncome(loaded)>0);assert.ok(travel(loaded,'kirov'));assert.equal(loaded.levels.cow,3);
});
test('routine production automatically cools, screens and releases milk, without bypassing the quality gate',()=>{
 const s=fresh();ensureNetwork(s);advanceProduction(s,1);assert.equal(sell(s),0);assert.ok(storedMilk(s)>0);advanceProduction(s,14);assert.ok(s.milk>0);assert.ok(sell(s)>0);
});
test('special incident stops automatic release and requires the appropriate product and safe isolation',()=>{
 const s=fresh();ensureNetwork(s);s.production.tests=3;s.production.batches=6;advanceProduction(s,10);assert.ok(needsManualCheck(s));assert.equal(s.milk,0);assert.equal(runLabCheck(s,'scan'),false);assert.ok(runLabCheck(s,'test'));advanceProduction(s,6);assert.ok(s.production.lab.blocked);assert.equal(sell(s),0);assert.ok(isolateLab(s)>0);
});
import {finishNetwork,totalUpgrades} from '../dist/network.mjs';
test('every chapter can advance and the Moscow completion reward is one-time',()=>{
 const s=fresh();ensureNetwork(s);
 for(let i=0;i<cities.length;i++){
  const c=cities[i];assert.equal(s.network.active,c.id);
  s.levels.cow+=c.upgradeGoal;recordCityOrders(s,c.orderGoal);
  assert.ok(cityProgress(s,c.id).done);
  if(i<cities.length-1)assert.ok(travel(s,cities[i+1].id));
 }
 assert.ok(finishNetwork(s));assert.equal(s.network.finished,true);
 const money=s.money;assert.equal(finishNetwork(s),false);assert.equal(s.money,money);
});
