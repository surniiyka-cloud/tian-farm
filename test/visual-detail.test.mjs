import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three/three.module.min.mjs';
import {surfaceSample,detailSurface} from '../dist/material-detail.mjs';
import {makeCityBarn} from '../dist/barn-city.mjs';
import {makeCityMilker} from '../dist/milker-city.mjs';
import {makeCityStorage} from '../dist/storage-city.mjs';
import {makeCityLab} from '../dist/lab-city.mjs';
test('all PBR profiles yield bounded deterministic pixels and real detail',()=>{
 const profiles=['timber','plaster','concrete','roof','painted','steel','iron','glass','solar','rubber'];
 for(const p of profiles){const a=surfaceSample(p,2,4),b=surfaceSample(p,17,50);assert.equal(a.length,3);assert.ok([...a,...b].every(v=>Number.isInteger(v)&&v>=0&&v<=255));assert.deepEqual(surfaceSample(p,2,4),a);assert.notDeepEqual(a,b);}
});
test('all 80 approved building models retain real 3D geometry and finite footprint',()=>{
 for(const create of [makeCityBarn,makeCityMilker,makeCityStorage,makeCityLab])for(let stage=0;stage<20;stage++){
  const group=new T.Group(),o=create(group,stage);assert.equal(o.userData.cityStage,stage);
  const bounds=new T.Box3().setFromObject(o),size=bounds.getSize(new T.Vector3());
  assert.ok([size.x,size.y,size.z].every(n=>Number.isFinite(n)&&n>.2&&n<8));let meshes=0;o.traverse(node=>{if(node.isMesh){meshes++;assert.ok(node.geometry.attributes.position.count>0);}});assert.ok(meshes>=3);
 }
});
test('shared surfaces are safely omitted when no browser canvas exists',()=>{const m=new T.MeshStandardMaterial({color:0xe85222});detailSurface(m,'painted');assert.equal(m.map,null);assert.equal(m.color.getHex(),0xe85222);});
