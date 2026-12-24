import test from 'node:test';
import assert from 'node:assert/strict';
import {skyFrame,DAY_PERIOD} from '../dist/day-night.mjs';
import {landscapingPlan} from '../dist/landscape-upgrades.mjs';
import {penBounds} from '../dist/farm-rules.mjs';
import {readFileSync} from 'node:fs';
test('each landscaping tier places every lamp outside doors, pen and pedestrian paths',()=>{
 for(let pen=0;pen<=5;pen++)for(const level of [1,3,6,9,13,17])for(const l of [{barn:1,milker:0,cooler:0,lab:0},{barn:1,milker:1,cooler:1,lab:1}]){
  const b=penBounds(pen,0),p=landscapingPlan(level,b,l);assert.equal(p.lights.length,p.lamps);
  for(const [x,z] of p.lights){assert.ok(!(Math.abs(x+5.15)<1.04&&z> -1.19&&z<.75));assert.ok(!(x>b.left-.44&&x<b.right+.44&&z>b.back-.44&&z<b.front+.44));
   for(const [a,b,c,d,w] of p.paths){const dx=c-a,dz=d-b,u=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));assert.ok(Math.hypot(x-a-dx*u,z-b-dz*u)>=w/2+.27-1e-8);}
  }
 }
});
test('sky cycles through day, dusk and night, with day/night preview overrides',()=>{
 const noon=skyFrame(0,0),dusk=skyFrame(DAY_PERIOD*6.5/24,0),midnight=skyFrame(DAY_PERIOD/2,0);
 assert.equal(noon.daylight,1);assert.ok(dusk.night>0&&dusk.night<1);assert.equal(midnight.night,1);assert.equal(skyFrame(DAY_PERIOD,0).time,noon.time);assert.equal(skyFrame(0,0,'night').night,1);assert.equal(skyFrame(DAY_PERIOD/2,0,'day').daylight,1);
});
test('lighting is visual only, uses GPU light pools and software night tint',()=>{
 const read=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8'),farm=read('farm3d.mjs'),html=read('index.html');
 assert.ok(farm.includes('new T.PointLight'));assert.ok(farm.includes('nightWindow'));assert.ok(farm.includes('prepareNightScene()'));assert.ok(read('software3d.mjs').includes('.30+.70*d'));assert.ok(html.includes('data-sky-mode="night"'));assert.ok(html.includes('id="sky-clock"'));
});
