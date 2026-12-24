import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {skyFrame,DAY_PERIOD,clockAngle} from '../dist/day-night.mjs';
test('the 24-hour dial follows accelerated time and preview modes',()=>{
 for(const hour of [0,3,6,9,12,15,18,21]){
  const sky=skyFrame((hour-12)*DAY_PERIOD/24,0);
  assert.equal(sky.hour,hour);assert.equal(clockAngle(sky.hour),(12-hour)*15);
 }
 assert.equal(clockAngle(skyFrame(0,0,'day').hour),0);
 assert.equal(clockAngle(skyFrame(0,0,'night').hour),-165);
});
test('clock is independent of map button and coloured bulbs glow in both rendering modes',()=>{
 const read=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8'),html=read('index.html'),farm=read('farm3d.mjs'),soft=read('software3d.mjs');
 assert.match(html,/<\/button><\/div><div class="farm-clock" id="farm-clock"/);
 assert.ok(html.includes('id="clock-dial"'));assert.ok(html.includes('id="sky-clock"'));
 assert.ok(farm.includes('new T.SpriteMaterial'));assert.ok(farm.includes('T.AdditiveBlending'));assert.ok(farm.includes('bulb(treeDecor'));assert.ok(farm.includes('bulb(barns'));assert.ok(farm.includes('bulb(buildings'));
 assert.ok(soft.includes("globalCompositeOperation='screen'"));assert.ok(soft.includes('tmp.z>depth[idx]'));
});
