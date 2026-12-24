import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {fresh,restore} from '../dist/game.mjs';
import {ensureEconomy,buyEconomic} from '../dist/economy.mjs';
import {ensureNetwork} from '../dist/network.mjs';
import {ensureRules,penBounds} from '../dist/farm-rules.mjs';
import {ensureProduction,LAB_CHECKS} from '../dist/production.mjs';
import {productById} from '../dist/catalog.mjs';
import {planContract,contractOrder,fulfillContract} from '../dist/special-orders.mjs';
import {landscapingPlan,landscapingProfile} from '../dist/landscape-upgrades.mjs';
import {makeFarmLandscaping} from '../dist/landscape-farm.mjs';
import {makeClientCar,rollClientCar} from '../dist/client-car.mjs';
import * as T from '../dist/vendor/three/three.module.min.mjs';
const date=Date.UTC(2026,11,24,10);
function state(){const s=fresh(date);ensureEconomy(s,true);ensureNetwork(s);ensureRules(s);return s;}
test('starter cow gets ordinary orders only; later contract deadline is generous and expires without penalty',()=>{
 const s=state();assert.equal(contractOrder(s,date),null);buyEconomic(s,'cow');const plan=planContract(s,date);assert.equal(plan.grade,'raw');assert.ok(plan.milk<=15);assert.ok(plan.deadline-date>=180000);assert.equal(contractOrder(s,date),null);assert.equal(s.special.offers.kirov,undefined);
 s.levels.cow=3;s.levels.barn=1;s.levels.milker=1;s.levels.cooler=1;s.tutorial={finished:true};s.network.orders.kirov=3;assert.equal(contractOrder(s,date),null);
 const arrival=s.special.offers.kirov.arrival;assert.ok(arrival-date>=180000);assert.equal(contractOrder(s,arrival-1),null);assert.equal(contractOrder(s,arrival,{activate:false}),null);const o=contractOrder(s,arrival);assert.equal(o.grade,'chilled');assert.ok(o.deadline-arrival>=300000);const money=s.money;assert.ok(contractOrder(s,o.deadline).expired);assert.equal(fulfillContract(s,o.deadline),0);assert.equal(s.money,money);assert.ok(contractOrder(s,o.deadline+10000).expired);
});
test('arrival snapshots grade, amount, and time, persists across reload; never introduces unreachable checked order',()=>{
 const s=state();s.levels.cow=4;s.levels.barn=1;s.levels.milker=1;s.levels.cooler=1;s.levels.lab=1;s.tutorial={finished:true};s.network.orders.kirov=3;s.production.tests=0;assert.equal(planContract(s,date).grade,'chilled');
 contractOrder(s,date);const t=s.special.offers.kirov.arrival,o=contractOrder(s,t);assert.equal(o.grade,'chilled');assert.ok(o.deadline-t>=300000);s.production.tests=10;assert.equal(contractOrder(s,t+1000).grade,'chilled');assert.equal(contractOrder(s,t+1000).deadline,o.deadline);s.last=t+1000;const r=restore(JSON.stringify(s),s.last).state;assert.equal(contractOrder(r,t+1000).milk,o.milk);assert.equal(contractOrder(r,t+1000).deadline,o.deadline);assert.equal(planContract(s,t).grade,'certified');
});
test('business sedan uses four rotating wheels and points forward',()=>{const car=makeClientCar(new T.Group());assert.equal(car.wheels.length,4);const b=new T.Box3().setFromObject(car.root);assert.ok(b.max.z-b.min.z>2);assert.ok(b.min.x>-.8&&b.max.x<.8);rollClientCar(car,.5);assert.ok(car.wheels.every(w=>w.rotation.x>0));assert.equal(car.root.userData.action,'contract');});
test('landscaping progressively changes paths sand to brick to asphalt and adds integrated lamps, no detached square',()=>{
 const bounds=penBounds(2),levels={cow:5,barn:1,milker:1,cooler:1,lab:1};
 assert.equal(landscapingPlan(0,bounds,levels).paths.length,0);
 assert.equal(landscapingProfile(1).surface,'sand');assert.equal(landscapingProfile(3).surface,'brick');assert.equal(landscapingProfile(6).surface,'asphalt');assert.ok(landscapingProfile(17).lamps>landscapingProfile(1).lamps);assert.ok(landscapingProfile(17).decoratedTrees>landscapingProfile(1).decoratedTrees);
 for(const n of [1,3,6,17]){const plan=landscapingPlan(n,bounds,levels),root=makeFarmLandscaping(new T.Group(),{level:n,bounds,levels,winter:true});assert.equal(root.children.filter(a=>a.userData.pathSurface).length,1);assert.equal(root.children.filter(a=>a.userData.landscapeLamp).length,plan.lights.length);assert.ok(plan.paths.every(p=>p[0]===p[2]||p[1]===p[3]));}
 assert.doesNotMatch(readFileSync(new URL('../dist/farm-assets.mjs',import.meta.url),'utf8'),/g\.userData\.garden=makeCityTerritory/);
});
test('4Sensor product and laboratory use manufacturer photograph with original inventory ID',()=>{assert.equal(productById('test').name,'4Sensor BSCT');assert.equal(productById('test').image,'4sensor');assert.equal(LAB_CHECKS.find(x=>x.id==='test').name,'4Sensor BSCT');assert.ok(existsSync(new URL('../dist/products/4sensor.webp',import.meta.url)));});

import {cityRequirements,cityProgress,cities} from '../dist/network.mjs';
test('Kirov and Kazan keep the starter objectives; chapter 3 onward gets steadily tougher without requiring lab checks',()=>{
 const s=state(),first=cityRequirements(0),second=cityRequirements(1);assert.deepEqual(first,second);
 let prev=second;for(let i=2;i<20;i++){const c=cityRequirements(i);assert.ok(c.upgrades>prev.upgrades&&c.orders>prev.orders&&c.revenueMultiplier>prev.revenueMultiplier);assert.ok(c.levels.cow>=prev.levels.cow);assert.equal(c.levels.lab,undefined);prev=c;}
 const id=cities[4].id;s.network.unlocked=cities.slice(0,5).map(c=>c.id);s.network.active=id;s.levels={cow:4,barn:1,milker:1,cooler:1,lab:0};s.network.orders[id]=100;s.network.revenue[id]=1e8;const progress=cityProgress(s,id);assert.equal(progress.infra,false);assert.ok(progress.requirements.some(r=>r.id==='cow'&&r.needed>4));
});
