import test from 'node:test';
import assert from 'node:assert/strict';
import {freshRanked} from '../supabase/functions/farm-game/ranked-engine.mjs';
import {setShift,managementTime,configureEquipment,managementTankCapacity,managementLabCapacity,equipmentMultiplier,setLoadout,activeLoadout,managementScenarioBonus,cleanManagement,activeRoles} from '../supabase/functions/farm-game/farm-management.mjs';
const now=Date.UTC(2026,11,24,12);
function sample(){const s=freshRanked(now);s.tutorial={finished:true,dismissed:true};s.network.unlocked=['kirov','kazan'];s.network.active='kazan';Object.assign(s.levels,{cow:4,cooler:2,lab:2,milker:2,staff:2,care:1});s.campaign.owned=['fly','marker','test','ekomilk'];return s;}
test('default configuration preserves the old economy; assignment limited to real workers and infrastructure',()=>{
 const s=sample();assert.equal(managementTankCapacity(s),400);assert.equal(managementLabCapacity(s,80),80);assert.equal(managementTime(s,'milking'),1);
 assert.equal(setShift(s,['milking','care','logistics'],now),false);assert.equal(setShift(s,['milking','milking'],now),false);
 s.levels.care=0;assert.equal(setShift(s,['care'],now),false);s.levels.care=1;
 assert.equal(setShift(s,['milking','care'],now),true);assert.equal(managementTime(s,'milking'),.94);assert.equal(managementTime(s,'care'),.9);assert.equal(setShift(s,['logistics'],now+1000),false);
 s.network.active='kirov';assert.deepEqual(activeRoles(s),[]);assert.equal(managementTime(s,'milking'),1);
});
test('capacity configuration cannot discard stored milk or interrupt analysis',()=>{
 const s=sample();assert.equal(configureEquipment(s,'cooler','capacity',now),true);assert.equal(managementTankCapacity(s),480);assert.equal(equipmentMultiplier(s,'cooler'),1.15);
 s.production.raw=450;assert.equal(configureEquipment(s,'cooler','speed',now+60000),false);
 s.production.raw=100;assert.equal(configureEquipment(s,'cooler','speed',now+60000),true);assert.equal(managementTankCapacity(s),340);assert.equal(equipmentMultiplier(s,'cooler'),.82);
 s.production.lab={litres:10};assert.equal(configureEquipment(s,'lab','speed',now),false);s.production.lab=null;
 assert.equal(configureEquipment(s,'lab','speed',now),true);assert.equal(managementLabCapacity(s,80),68);
});
test('permanent purchased products are not duplicated, and scenario bonus matches equipped item',()=>{
 const s=sample();assert.equal(setLoadout(s,['test']),false);assert.equal(setLoadout(s,['unknown']),false);assert.equal(setLoadout(s,['fly','marker','ekomilk']),false);
 assert.equal(setLoadout(s,['fly','ekomilk']),true);assert.equal(managementScenarioBonus(s,'care','fly'),.08);assert.equal(managementScenarioBonus(s,'lab'),.035);
 s.network.active='kirov';assert.deepEqual(activeLoadout(s),[]);assert.equal(setLoadout(s,['fly']),false);assert.equal(managementTankCapacity(s),400);
 s.network.active='kazan';assert.deepEqual(cleanManagement(s.management),s.management);
});
