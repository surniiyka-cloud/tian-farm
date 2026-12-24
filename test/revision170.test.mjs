import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three/three.module.min.mjs';
import {makeTrough,makeStorage,makeMilker,makeLaboratory,decorateTerritory} from '../dist/farm-assets.mjs';
import {equipmentStage,objectStage,penBounds,ensureRules} from '../dist/farm-rules.mjs';
import {fresh,restore} from '../dist/game.mjs';
import {ensureEconomy,buyEconomic,saleQuote} from '../dist/economy.mjs';
import {ensureNetwork} from '../dist/network.mjs';
import {ensureProduction,milkBatch} from '../dist/production.mjs';
function dimensions(g){g.updateMatrixWorld(true);const box=new T.Box3().setFromObject(g),size=box.getSize(new T.Vector3());assert.ok(size.toArray().every(n=>Number.isFinite(n)&&n>0));let n=0;g.traverse(o=>{if(o.isMesh){n++;assert.ok(o.geometry.attributes.position.count>0);}});return{size,n};}
test('all five 3D equipment passports have finite, distinct meshes and bounded physical footprints',()=>{
 const makers=[(g,i)=>makeTrough(g,i), (g,i)=>makeTrough(g,i,true),makeStorage,makeMilker,makeLaboratory];
 for(const make of makers){const counts=[];for(let i=0;i<5;i++){const p=new T.Group(),g=make(p,i),d=dimensions(g);counts.push(d.n);assert.equal(g.userData.stage,i);assert.ok(d.size.x<4&&d.size.z<3&&d.size.y<3.2);}
 assert.ok(new Set(counts).size>=2);}
});
test('territory starts with an independent yard and interactive order board for every appearance',()=>{for(let stage=0;stage<20;stage++){const g=new T.Group();const {root,targets}=decorateTerritory(g,{stage,bounds:penBounds(2,stage),levels:{cow:4,barn:1},winter:true});const b=new T.Box3().setFromObject(root);assert.ok(b.getSize(new T.Vector3()).toArray().every(Number.isFinite));assert.equal(root.userData.stage,stage);assert.ok(targets.some(t=>t.userData.action==='orders'));}});
test('equipment advances over levels and cities without jumping to max at the first city',()=>{assert.equal(equipmentStage(0,0),0);assert.equal(equipmentStage(1,0),1);assert.equal(equipmentStage(50,0),1);assert.equal(equipmentStage(50,19),4);assert.equal(objectStage('cooler',1,0),0);assert.equal(objectStage('cooler',2,0),0);assert.equal(objectStage('cooler',1,19),0);for(let i=0;i<19;i++){assert.ok(equipmentStage(4,i)<=equipmentStage(4,i+1));}});
test('new tracks have purchase effects and survive saves without changing starting money',()=>{const s=fresh();ensureEconomy(s,true);ensureNetwork(s);ensureRules(s);assert.equal(s.money,30);assert.ok(buyEconomic(s,'cow'));s.money=2000;assert.ok(buyEconomic(s,'barn'));assert.ok(buyEconomic(s,'feeder'));assert.ok(buyEconomic(s,'drinker'));for(let i=0;i<4;i++)assert.ok(buyEconomic(s,'territory'));const p=ensureProduction(s);p.feed=80;p.water=80;milkBatch(s);assert.ok(p.feed>74);assert.ok(p.water>75);const q=saleQuote(s);assert.ok(q.value>q.total*2);const r=restore(JSON.stringify(s),s.last).state;ensureRules(r);assert.equal(r.levels.feeder,1);assert.equal(r.levels.drinker,1);assert.equal(r.levels.territory,1);});
