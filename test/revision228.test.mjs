import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,restore} from '../dist/game.mjs';
import {ensureEconomy} from '../dist/economy.mjs';
import {ensureNetwork} from '../dist/network.mjs';
import {ensureRules} from '../dist/farm-rules.mjs';
import {ensureCampaign,buyProduct} from '../dist/campaign.mjs';
import {ensureSensorEconomy,sensorBatchTarget,setSensorAuto,startSensorCheck,advanceProduction,labDuration} from '../dist/production.mjs';
import {createLabDiorama,animateLabDiorama} from '../dist/lab-spectator.mjs';
import * as T from '../dist/vendor/three/three.module.min.mjs';
const date=Date.UTC(2026,11,24,10);
function farm(){const s=fresh(date);ensureEconomy(s,true);ensureNetwork(s);ensureRules(s);ensureCampaign(s,date);ensureSensorEconomy(s,true);s.money=10000;s.levels.cow=4;s.levels.barn=1;s.levels.milker=1;s.levels.cooler=1;s.levels.lab=1;s.production.cooled=60;return s;}
test('a purchase starts automatic checks without manual actions; one full batch uses one test and result is stored automatically',()=>{
 const s=farm(),p=s.production;assert.equal(p.tests,0);assert.ok(buyProduct(s,'test'));assert.equal(p.autoTest,true);assert.equal(sensorBatchTarget(s),60);const money=s.money;advanceProduction(s,1);assert.equal(p.tests,9);assert.ok(p.lab.autoFinish);advanceProduction(s,labDuration(s)+1);assert.equal(s.milk,60);assert.equal(p.lastSensorResult.status,'passed');assert.equal(p.lastSensorResult.litres,60);assert.equal(s.money,money);
});
test('pause stops future checks, not the in-progress one; buying again never overrides a chosen pause',()=>{
 const s=farm(),p=s.production;buyProduct(s,'test');advanceProduction(s,1);assert.ok(setSensorAuto(s,false));advanceProduction(s,labDuration(s)+1);assert.equal(s.milk,60);assert.equal(p.lab,null);p.cooled=100;buyProduct(s,'test');assert.equal(p.autoTest,false);const before=p.tests;advanceProduction(s,30);assert.equal(p.tests,before);assert.ok(startSensorCheck(s));assert.equal(p.tests,before-1);advanceProduction(s,labDuration(s)+1);assert.equal(p.lab,null);assert.ok(s.milk>60);
});
test('automatic check isolates a fictional signal and retains a visible result across refresh without another click',()=>{
 const s=farm(),p=s.production;p.batches=6;buyProduct(s,'test');advanceProduction(s,1);advanceProduction(s,labDuration(s)+1);assert.equal(p.lastSensorResult.status,'isolated');assert.equal(p.lastSensorResult.litres,60);assert.equal(s.milk,0);assert.equal(p.lab,null);s.last=date;const r=restore(JSON.stringify(s),date).state;assert.equal(r.production.lastSensorResult.status,'isolated');
});
test('3D worker bends arms, holds sample and strip in game animation, and rests at end',()=>{
 const m=createLabDiorama(new T.Group());animateLabDiorama(m,'working',.4,1);assert.equal(m.handSample.visible,true);assert.equal(m.handStrip.visible,true);assert.ok(m.worker.elbows[1].rotation.x<-.2);animateLabDiorama(m,'passed',1,2);assert.equal(m.handSample.visible,false);assert.equal(m.handStrip.visible,false);assert.equal(m.led.material.color.getHex(),0x65b56a);
});
