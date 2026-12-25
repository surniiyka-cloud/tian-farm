import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {landscapingPlan,landscapingView,landscapingProfile} from '../dist/landscape-upgrades.mjs';
import {penBounds} from '../dist/farm-rules.mjs';
test('the first territory investments show construction before a level advances',()=>{
 const b=penBounds(0),l={barn:1,milker:0,cooler:0,lab:0};
 assert.equal(landscapingPlan(0,b,l,{paid:0,city:0}).paths.length,0);
 let end=-5.15;
 for(let paid=1;paid<4;paid++){const p=landscapingPlan(0,b,l,{paid,city:0});assert.equal(p.surface,'sand');assert.ok(p.paths[0][2]>end);end=p.paths[0][2];assert.ok(p.lights.length>0);}
 assert.ok(landscapingPlan(1,b,l,{paid:0,city:0}).paths[0][2]>end);
 assert.equal(landscapingProfile(0).tier,0);
});
test('invested development increases without changing authoritative thresholds',()=>{
 for(let city=0;city<20;city++)for(let level=0;level<17;level++){
  const a=landscapingView(level,{city,paid:0}),b=landscapingView(level+1,{city,paid:0});
  assert.ok(b.units>a.units);assert.ok(b.lamps>=a.lamps);assert.ok(b.decoratedTrees>=a.decoratedTrees);assert.equal(b.tier,landscapingProfile(level+1).tier);
 }
});
test('render updates for partial payments; actual caps replace price with MAX',()=>{
 const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
 assert.match(read('farm3d.mjs'),/territory-paid:'\+landscapeDevelopment\(s\)\.paid/);
 assert.match(read('app.mjs'),/maxed\?'MAX':cost/);assert.match(read('app.mjs'),/label\.textContent=maxed(?:\|\|reason)?\?'':/);
 assert.match(read('style.css'),/\.buy-button\.max-upgrade svg\{display:none!important\}/);
});
