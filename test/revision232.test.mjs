import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh} from '../dist/game.mjs';
import {ensureEconomy,buyEconomic} from '../dist/economy.mjs';
import {ensureNetwork} from '../dist/network.mjs';
import {ensureRules} from '../dist/farm-rules.mjs';
import {ensureProduction} from '../dist/production.mjs';
import {makeBackup,readBackup} from '../dist/save-backup.mjs';
const date=Date.UTC(2026,11,24,10);
function state(){const s=fresh(date);ensureEconomy(s,true);ensureNetwork(s);ensureRules(s);ensureProduction(s);return s;}
test('backup round trip preserves actual starter and developed game states instead of resetting them',()=>{
 for(const developed of [false,true]){const s=state();buyEconomic(s,'cow');s.money=85;s.orders=2;s.earned=75;s.network.orders.kirov=2;s.production.raw=10;s.tutorial={finished:false,feed:true,water:true,map:false};
 if(developed){s.levels.cow=4;s.levels.barn=1;s.levels.milker=2;s.levels.cooler=1;s.production.tests=6;s.network.unlocked.push('kazan');s.tutorial.finished=true;s.money=8192;}
 const b=makeBackup(s,'normal',date);const r=readBackup(b,'normal',date).state;assert.equal(r.money,s.money);assert.equal(r.levels.cow,s.levels.cow);assert.equal(r.production.raw,s.production.raw);assert.equal(r.production.tests,s.production.tests);assert.equal(r.network.orders.kirov,2);assert.deepEqual(r.network.unlocked,s.network.unlocked);assert.equal(r.tutorial.finished,s.tutorial.finished);}
});
test('unrelated or corrupt backup cannot overwrite a game, test saves remain isolated',()=>{
 const s=state();assert.throws(()=>readBackup('{}'),/копия/);assert.throws(()=>readBackup('invalid'),/прочитать/);assert.throws(()=>readBackup(makeBackup(s,'preview',date),'normal',date),/режиме/);
 s.money=-100;assert.throws(()=>readBackup(makeBackup(s,'normal',date),'normal',date),/повреждено/);
 s.money=100;s.network.previewReady=true;assert.throws(()=>readBackup(makeBackup(s,'normal',date),'normal',date),/тестовый/);
});
