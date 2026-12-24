import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three/three.module.min.mjs';
import {makeMilkTruck,rollMilkTruck} from '../dist/milk-truck.mjs';
test('the 3-D milk tanker has a finite realistic footprint, front +Z, six independent wheels',()=>{
 const scene=new T.Group(),car=makeMilkTruck(scene),bounds=new T.Box3().setFromObject(car.root),size=bounds.getSize(new T.Vector3());
 assert.equal(car.root.parent,scene);assert.equal(car.body.parent,car.root);assert.equal(car.root.userData.front,'+Z');assert.equal(car.wheels.length,6);
 assert.ok(size.x>1.3&&size.x<2.1&&size.y>1.3&&size.y<2.2&&size.z>3.9&&size.z<5);assert.ok(Math.abs(bounds.min.y)<.005);
 assert.equal(car.wheels.filter(w=>w.position.z>0).length,2);assert.equal(car.wheels.filter(w=>w.position.z<0).length,4);
 let meshes=0;car.root.traverse(n=>{if(n.isMesh){meshes++;assert.ok(n.geometry.attributes.position.array.every(Number.isFinite));}});assert.ok(meshes<60,'static wheel/vehicle details should be batched');
});
test('tanker wheel travel is distance-driven and reversible without rotating body',()=>{
 const car=makeMilkTruck(new T.Group());rollMilkTruck(car,.30);assert.ok(car.wheels.every(w=>Math.abs(w.rotation.x-1)<1e-8));assert.equal(car.body.rotation.x,0);
 rollMilkTruck(car,-.30);assert.ok(car.wheels.every(w=>Math.abs(w.rotation.x)<1e-8));rollMilkTruck(car,NaN);assert.ok(car.wheels.every(w=>w.rotation.x===0));
});