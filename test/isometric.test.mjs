import test from 'node:test';
import assert from 'node:assert/strict';
import {project,cowSlots,mapGround,mapAnimals} from '../dist/isometric.mjs';
test('all map livestock share orthographic ground projection and are sorted by depth',()=>{
 assert.deepEqual(project(0,0),[210,68]);
 assert.deepEqual(project(1,0),[234,82]);assert.deepEqual(project(0,1),[186,82]);
 assert.equal(cowSlots.length,6);
 assert.equal(new Set(cowSlots.map(x=>x.id)).size,6);
 for(let i=1;i<cowSlots.length;i++)assert.ok(cowSlots[i].xy[1]>=cowSlots[i-1].xy[1]);
 for(const x of cowSlots){assert.ok(x.u>3.2&&x.u<8&&x.v>3&&x.v<8);assert.ok(mapAnimals.includes(`data-cow="${x.id}"`));}
 assert.ok(mapGround.includes('back-paddock-fence'));
});
