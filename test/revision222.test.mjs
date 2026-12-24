import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,restore} from '../dist/game.mjs';
import {ensureEconomy,buyEconomic} from '../dist/economy.mjs';
import {ensureNetwork} from '../dist/network.mjs';
import {ensureRules} from '../dist/farm-rules.mjs';
import {ensureProduction,coolingTime} from '../dist/production.mjs';
import {festival,festivalOrder,fulfillFestival,contractOrder,fulfillContract,planContract} from '../dist/special-orders.mjs';
import {regionalPerk,localBonus} from '../dist/regional-perks.mjs';
import {tutorialAllowsTab,tutorialAllowsUpgrade} from '../dist/tutorial-core.mjs';
import {queueIntro,cleanIntros} from '../dist/object-intro.mjs';
import {makeFestivalSleigh,animateFestivalSleigh} from '../dist/festival-model.mjs';
import * as T from '../dist/vendor/three/three.module.min.mjs';
const date=(day)=>Date.UTC(2026,11,day,10);
function state(){const s=fresh(date(24));ensureEconomy(s,true);ensureNetwork(s);ensureRules(s);return s;}
test('holiday delivery available only in the festival dates, limited to once daily across cities and survives restore',()=>{
 const s=state();assert.equal(festivalOrder(s,date(24)),null);buyEconomic(s,'cow');assert.equal(festival(date(14)),null);assert.equal(festival(Date.UTC(2027,0,14,20)).kind,'new-year');assert.equal(festival(Date.UTC(2027,0,15,0)),null);
 const p=ensureProduction(s);p.raw=85;const o=festivalOrder(s,date(24));assert.ok(o.ready);const initial=s.money;const paid=fulfillFestival(s,date(24));assert.equal(s.money,initial+paid.reward);assert.equal(p.raw,85-o.milk);assert.equal(fulfillFestival(s,date(24)),null);s.network.active='kazan';assert.equal(festivalOrder(s,date(24)).done,true);
 s.network.active='kirov';s.last=date(24);const saved=restore(JSON.stringify(s),date(24)).state;assert.equal(festivalOrder(saved,date(24)).done,true);assert.equal(festivalOrder(saved,date(25)).done,false);assert.equal(festivalOrder(saved,date(25)).count,1);
});
test('festival milestones 3 and 7 pay one-time bonuses, no double claim and calendar has other seasons',()=>{
 const s=state();buyEconomic(s,'cow');for(let i=0;i<7;i++){s.production.raw=95;const r=fulfillFestival(s,date(18+i));assert.equal(r.count,i+1);assert.equal(r.bonus>0,i===2||i===6);assert.equal(fulfillFestival(s,date(18+i)),null);}assert.equal(festival(Date.UTC(2027,2,4)).kind,'spring');assert.equal(festival(Date.UTC(2027,8,17)).kind,'harvest');
});
test('contract grade adapts to infrastructure and 4Sensor stock; delivery is limited once per city per day',()=>{
 const s=state();s.levels.cow=4;s.levels.barn=1;s.levels.milker=1;s.levels.cooler=1;s.levels.lab=1;s.tutorial={finished:true};s.network.orders.kirov=3;s.network.orders.kazan=3;s.production.cooled=100;s.production.tests=0;assert.equal(planContract(s,date(24)).grade,'chilled');s.campaign={owned:['ekomilk'],rep:0};s.milk=100;assert.equal(planContract(s,date(24)).grade,'certified');assert.equal(contractOrder(s,date(24)),null);const start=s.special.offers.kirov.arrival;const o=contractOrder(s,start);assert.ok(o.ready);const payment=fulfillContract(s,start);assert.equal(payment,o.reward);assert.equal(s.milk,100-o.milk);assert.equal(fulfillContract(s,start),0);s.network.active='kazan';s.production.cooled=90;assert.equal(contractOrder(s,date(24)),null);const k=s.special.offers.kazan.arrival;assert.ok(contractOrder(s,k).ready);assert.ok(fulfillContract(s,k)>0);s.network.active='kirov';assert.ok(contractOrder(s,start).done);
});
test('regional advantage is local and real; Kirov remains unchanged',()=>{
 const s=state();s.levels.cooler=1;const t=coolingTime(s);assert.equal(localBonus(s,'contract'),.08);s.network.active='kazan';assert.equal(regionalPerk(s).kind,'cooling');assert.equal(localBonus(s,'cooling'),.15);assert.ok(coolingTime(s)<t);s.network.active='kirov';assert.equal(coolingTime(s),t);
});
test('onboarding gates other tabs, object intros queue once and persist',()=>{
 const s=state();assert.equal(tutorialAllowsTab(s,false,'farm'),true);assert.equal(tutorialAllowsTab(s,false,'catalog'),false);assert.equal(tutorialAllowsTab(s,false,'orders'),false);assert.equal(tutorialAllowsUpgrade(s,false,'barn'),false);assert.equal(tutorialAllowsTab(s,true,'catalog'),true);
 assert.equal(queueIntro(s,'lab',0),true);assert.equal(queueIntro(s,'lab',0),false);assert.equal(queueIntro(s,'barn',1),false);assert.equal(queueIntro(s,'care',0,true),false);assert.deepEqual(cleanIntros(s.intros).pending,['lab']);const restored=restore(JSON.stringify(s),s.last).state;assert.deepEqual(restored.intros.pending,['lab']);
});
test('sleigh has actual 3D Santa, pair of articulated reindeer and animated legs',()=>{
 const root=new T.Group(),model=makeFestivalSleigh(root);assert.equal(model.root.userData.action,'festival');assert.equal(model.deerPair.length,2);assert.equal(model.deerPair[0].legs.length,4);animateFestivalSleigh(model,.12,true);assert.ok(Math.abs(model.deerPair[0].legs[0].thigh.rotation.x)>.01);animateFestivalSleigh(model,.12,false);assert.equal(model.deerPair[0].legs[0].thigh.rotation.x,0);const b=new T.Box3().setFromObject(root);assert.ok(b.max.y>1.3&&b.max.z-b.min.z>2.5);
});
