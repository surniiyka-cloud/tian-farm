import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
test('online entry does not initialize or render 3D before authentication',()=>{
 const app=read('app.mjs'),html=read('index.html'),scene=read('farm3d.mjs');
 assert.ok(app.includes('if(sceneStarted||(publicRelease&&!rankClient?.ready))return'));
 assert.ok(app.includes('function render(){\n  if(publicRelease&&!rankClient?.ready)return;'));
 assert.ok(app.includes('rankUI?.draw();if(!wasRanked||reset||oldCity'));
 assert.ok(app.includes('if(!publicRelease)startFarmScene()'));
 assert.ok(!html.includes('rel="modulepreload" href="./farm3d'));
 assert.ok(scene.includes("$('rank-dialog')?.open"));
});
test('software renderer skips offscreen meshes and yields CPU between heavy frames',()=>{
 assert.ok(read('software3d.mjs').includes('frustum.intersectsSphere(sphere)'));
 assert.ok(read('farm3d.mjs').includes('lastDraw=performance.now();if(renderer.software)softwareRest='));
});
