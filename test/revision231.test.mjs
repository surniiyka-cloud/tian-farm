import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,restore} from '../dist/game.mjs';
import {ensureEconomy} from '../dist/economy.mjs';
import {ensureRules} from '../dist/farm-rules.mjs';
import {ensureNetwork} from '../dist/network.mjs';
import {contractOrder,contractUnlocked,planContract,cleanSpecial,contractArrivalDelay} from '../dist/special-orders.mjs';
const date=Date.UTC(2026,11,24,10);
function state(){const s=fresh(date);ensureEconomy(s,true);ensureNetwork(s);ensureRules(s);return s;}
test('early car cannot arrive even if the player already has a legacy active contract',()=>{
 const s=state();s.levels.cow=1;s.special=cleanSpecial({offers:{kirov:{day:20261224,arrival:date-1000,status:'active',...planContract(s,date)}}});
 assert.equal(contractUnlocked(s),false);assert.equal(contractOrder(s,date),null);assert.equal(s.special.offers.kirov,undefined);
 s.levels.cow=3;s.levels.barn=1;s.levels.milker=1;s.levels.cooler=1;s.network.orders.kirov=3;
 assert.equal(contractUnlocked(s),false);assert.equal(contractOrder(s,date),null);
 s.tutorial={finished:true};s.network.orders.kirov=2;assert.equal(contractUnlocked(s),false);s.network.orders.kirov=3;assert.equal(contractUnlocked(s),true);
 assert.equal(contractOrder(s,date),null);const arrival=s.special.offers.kirov.arrival;assert.ok(arrival-date>=180000&&arrival-date<300000);
 s.last=date;const r=restore(JSON.stringify(s),date).state;assert.equal(r.special.offers.kirov.arrival,arrival);assert.equal(contractOrder(r,arrival-1),null);assert.equal(contractOrder(r,arrival).status,'active');
});
test('a waiting legacy offer gets a new delay after unlock, independent by city',()=>{
 const s=state();s.levels.cow=3;s.levels.barn=s.levels.milker=s.levels.cooler=1;s.tutorial={finished:true};s.network.orders.kirov=3;
 s.special=cleanSpecial({offers:{kirov:{day:20261224,arrival:date-100,status:'waiting'}}});
 assert.equal(contractOrder(s,date),null);assert.ok(s.special.offers.kirov.arrival>=date+180000);
 s.network.active='kazan';assert.equal(contractUnlocked(s),false);assert.equal(contractOrder(s,date),null);s.network.orders.kazan=3;
 assert.equal(contractOrder(s,date),null);assert.ok(s.special.offers.kazan.arrival>=date+180000);
 s.network.previewReady=true;assert.equal(contractArrivalDelay(s,20261224),6500);
});
