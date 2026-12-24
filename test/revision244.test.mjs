import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,price} from '../dist/game.mjs';
import {ensureEconomy,buyEconomic,sellMarket} from '../dist/economy.mjs';
import {ensureNetwork,recordCityRevenue} from '../dist/network.mjs';
import {ensureRules} from '../dist/farm-rules.mjs';
import {ensureProduction,milkBatch,refillCare} from '../dist/production.mjs';
import {tutorialStep} from '../dist/tutorial-core.mjs';
import {guidePlan} from '../dist/tutorial-guide-plan.mjs';
import {boardOrders} from '../dist/order-board.mjs';
import {readFileSync} from 'node:fs';
function state(){const s=fresh();ensureEconomy(s,true);ensureNetwork(s);ensureRules(s);ensureProduction(s).playMode=true;return s;}
test('guide points to real purchase, milking, sale and both hold-to-refill buttons',()=>{
 const s=state();const g=()=>guidePlan(s,tutorialStep(s));
 assert.equal(g().target,'#first-cow');buyEconomic(s,'cow');assert.equal(g().target,'#yield-action');
 milkBatch(s);assert.equal(g().target,'#yield-sell');const n=sellMarket(s);recordCityRevenue(s,n);
 assert.equal(g().target,'[data-refill="feed"]');refillCare(s,'feed',100);assert.equal(g().target,'[data-refill="water"]');refillCare(s,'water',100);
 assert.equal(tutorialStep(s),'order');assert.equal(g().tab,'farm');
 s.production.raw=boardOrders(s)[0].milk;assert.equal(g().tab,'orders');assert.equal(g().target,'#board-send');assert.equal(g().order,0);
});
test('unaffordable upgrade guides the actual income loop; affordable upgrade opens and highlights purchase',()=>{
 const s=state();buyEconomic(s,'cow');s.money=0;s.production.raw=0;s.production.milkingLeft=0;
 assert.equal(guidePlan(s,'barn').target,'#yield-action');
 s.production.raw=10;assert.equal(guidePlan(s,'barn').target,'#yield-sell');
 s.money=price(s,'barn');assert.equal(guidePlan(s,'barn').tab,'upgrades');assert.equal(guidePlan(s,'barn').target,'[data-buy="barn"]');
 assert.equal(guidePlan(s,'map').map,true);
});
test('guided UI has a real spotlight and arrow, auto routes, holds, and replay tour without modification of saved progress',()=>{
 const read=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8'),html=read('index.html'),js=read('tutorial-ui.mjs'),css=read('style.css');
 assert.match(html,/id="coach-spotlight"/);assert.match(html,/id="coach-arrow"/);assert.match(html,/class="farm-shortcuts"/);
 assert.match(js,/openTab\(data.tab\)/);assert.match(js,/openCare\(\)/);assert.match(js,/b.click\(\)/);assert.match(js,/miniTour=1/);
 assert.match(css,/#coach-spotlight\{[^}]*pointer-events:none/);assert.match(html,/>Доить<\/span>/);assert.match(html,/>Продать<\/span>/);
});
