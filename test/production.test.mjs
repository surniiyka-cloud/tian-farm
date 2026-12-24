import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,restore,sell,fulfill,capacity} from '../dist/game.mjs';
import {ensureProduction,storedMilk,milkBatch,care,startCooling,advanceProduction,startLab,runLabCheck,releaseLab,refillTests,isolateLab,LAB_CHECKS} from '../dist/production.mjs';
test('raw milk cannot be sold or delivered; release requires cooling and all three lab checks',()=>{
 const s=fresh(0),p=ensureProduction(s);
 assert.equal(milkBatch(s),12);assert.equal(milkBatch(s),0);assert.equal(sell(s),0);assert.equal(fulfill(s),0);assert.equal(startLab(s),false);
 assert.ok(startCooling(s));assert.equal(startLab(s),false);advanceProduction(s,10);assert.ok(startLab(s));assert.equal(releaseLab(s),0);assert.equal(runLabCheck(s,'scan'),false);
 for(const check of LAB_CHECKS){assert.ok(runLabCheck(s,check.id));assert.equal(releaseLab(s),0);advanceProduction(s,6);}
 assert.equal(releaseLab(s),12);assert.equal(p.tests,2);assert.equal(sell(s),24);assert.equal(storedMilk(s),0);
});
test('failed fictional antibiotic screen blocks sale and releases only to isolation',()=>{
 const s=fresh(),p=ensureProduction(s);p.batches=6;p.cooled=40;
 startLab(s);runLabCheck(s,'test');advanceProduction(s,6);
 assert.equal(p.lab.blocked,true);assert.equal(runLabCheck(s,'ekomilk'),false);assert.equal(releaseLab(s),0);assert.equal(sell(s),0);assert.equal(isolateLab(s),40);assert.equal(storedMilk(s),0);
});
test('old milk migrates to untested storage; new state preserves coins, levels, pending batch and test stock on restore',()=>{
 const s=fresh(1000);s.money=100;s.milk=70;s.levels.cow=4;
 const p=ensureProduction(s);assert.equal(p.raw,70);assert.equal(s.milk,0);startCooling(s);
 const saved=restore(JSON.stringify(s),1000).state;assert.equal(saved.production.cooling,70);assert.equal(saved.money,100);assert.equal(saved.levels.cow,4);assert.equal(saved.production.tests,3);
});
test('automation respects feed, water and storage; backup training kit avoids a stalled zero-balance game',()=>{
 const s=fresh(),p=ensureProduction(s);s.levels.milker=10;advanceProduction(s,7200);assert.ok(storedMilk(s)<=capacity(s));assert.equal(s.milk,0);
 p.feed=0;assert.equal(milkBatch(s),0);assert.ok(care(s,'feed'));p.tests=0;assert.equal(refillTests(s),'training');assert.equal(p.tests,1);
});
import {ensureCampaign,routeQuote,deliverRoute} from '../dist/campaign.mjs';
test('regional shipments cannot use untested stock even with all required products',()=>{
 const s=fresh(),p=ensureProduction(s),c=ensureCampaign(s);c.owned=['fly','marker'];c.rep=8;p.cooled=90;
 assert.equal(routeQuote(s,'kirov').ready,false);assert.equal(deliverRoute(s,'kirov'),null);
 startLab(s);for(const check of LAB_CHECKS){runLabCheck(s,check.id);advanceProduction(s,6);}
 releaseLab(s);assert.equal(routeQuote(s,'kirov').ready,true);assert.ok(deliverRoute(s,'kirov'));
});
