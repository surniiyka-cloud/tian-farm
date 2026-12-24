import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
test('the bundled cow is a real animated GLB and the renderer is self-contained',async()=>{
 const b=readFileSync(new URL('../dist/assets/3d/cow.glb',import.meta.url));
 assert.equal(b.toString('ascii',0,4),'glTF');
 const len=b.readUInt32LE(12),doc=JSON.parse(b.toString('utf8',20,20+len));
 for(const name of ['Walk','Eating','Idle'])assert.ok(doc.animations.some(a=>a.name===name));
 assert.ok(doc.skins.length>0);
 assert.ok(existsSync(new URL('../dist/vendor/three/three.module.min.mjs',import.meta.url)));
 const m=await import('../dist/farm3d.mjs');assert.equal(typeof m.makeFarm3D,'function');
});
