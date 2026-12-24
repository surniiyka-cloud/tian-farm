import test from 'node:test';
import assert from 'node:assert/strict';
import {development,developmentPlan,developmentClearance,villagePlan,villageClearance,developmentThresholds} from '../dist/world-development.mjs';
import {cities} from '../dist/network.mjs';
import {riverProfile} from '../dist/landscape-layout.mjs';
import {penBounds} from '../dist/farm-rules.mjs';
import {readFileSync} from 'node:fs';
test('every farm grade is computed from the actual cumulative upgrade level',()=>{
 for(let grade=0;grade<6;grade++){const n=developmentThresholds[grade];assert.equal(development({cow:n}).grade,grade);assert.equal(development({cow:n}).percent,grade===5?100:0);}
 assert.equal(development({cow:2}).grade,0);
});
test('support infrastructure is outside the animal pen, and its entrance changes with pen expansion',()=>{
 for(let i=0;i<20;i++)for(let pen=0;pen<=5;pen++){const b=penBounds(pen,i),p=developmentPlan({cow:50},b);for(const q of [p.entrance,p.service,p.parking,p.annex,p.solar]){assert.ok(q.x<b.left||q.x>b.right||q.z>b.front||q.z<b.back);assert.equal(developmentClearance(p,q.x,q.z),false);}
 assert.ok(p.entrance.z>b.front);}
});
test('settlement buildings and roads do not intersect river or forest',()=>{
 for(const city of cities){const p=villagePlan(city);for(const h of p.houses){assert.equal(villageClearance(city,h.x,h.z,1),false);assert.ok(h.z<-10);}
 if(p.wet){const r=riverProfile(p.road.z,city.index);assert.ok(p.road.left-1.46>r.center+r.halfWidth);}
 assert.equal(villageClearance(city,0,p.road.z,1),false);}
});
test('grade milestone has a whole-farm camera reveal, and background models have no click actions',()=>{
 const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
 assert.match(read('app.mjs'),/after\.grade>before/);assert.match(read('app.mjs'),/grade\?'development':id/);assert.match(read('farm3d.mjs'),/id==='development'\)selected=\[pen,buildings/);assert.match(read('farm3d.mjs'),/village\?\.tick/);assert.doesNotMatch(read('world-decor.mjs'),/userData\.action\s*=/);
});
