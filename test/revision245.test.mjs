import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {perimeterForest,dryTreePosition} from '../dist/landscape-layout.mjs';
import {trafficClearance} from '../dist/traffic-layout.mjs';
import {cities} from '../dist/network.mjs';
test('every city has a dense deterministic forest belt, clear farm, dry trees and filled distant edges',()=>{
 for(const city of cities){
  const trees=perimeterForest(city);assert.ok(trees.length>500,city.id);assert.deepEqual(trees,perimeterForest(city));
  for(const [x,z,h] of trees){assert.ok(dryTreePosition(city,x,z,h),city.id);assert.ok(!(x>-11.5&&x<13&&z>-9.7&&z<15.2));assert.ok(trafficClearance(city,x,z,h*.31),city.id);}
  assert.ok(Math.min(...trees.map(t=>t[0]))<-45);assert.ok(Math.max(...trees.map(t=>t[0]))>45);assert.ok(Math.min(...trees.map(t=>t[1]))<-45);assert.ok(Math.max(...trees.map(t=>t[1]))>45);
 }
});
test('camera toolbar is absent while gesture and interior navigation remain',()=>{
 const read=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8'),js=read('farm3d.mjs'),css=read('style.css'),ui=read('farm-play-ui.mjs');
 assert.doesNotMatch(js,/cameraControls/);assert.match(js,/addEventListener\('wheel'/);assert.match(js,/addEventListener\('dblclick'/);
 assert.match(ui,/data-tool="inside"/);assert.match(css,/\.farm-world:not\(\[data-mode="inside"\]\) #inside-toggle\{display:none!important\}/);
 assert.match(css,/width:min\(1020px,calc\(100% - 52px\)\)/);assert.match(css,/width:32px;height:32px/);
 assert.match(js,/new T\.InstancedMesh\(geo,mat,points\.length\)/);
});
