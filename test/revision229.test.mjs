import test from 'node:test';
import assert from 'node:assert/strict';
import {roadLayout,rectIntersection,rectContains,brickLayout} from '../dist/path-layout.mjs';
import {landscapingPlan} from '../dist/landscape-upgrades.mjs';
import {penBounds} from '../dist/farm-rules.mjs';
const covered=(rects,x,z)=>rects.some(r=>rectContains(r,x,z));
test('T and L junctions have a continuous surface and no curb crossing the travel lane',()=>{
 const paths=[[0,0,4,0,1],[2,0,2,4,1],[2,4,6,4,1]];
 const {pavement,curbs}=roadLayout(paths);
 for(const [x,z] of [[2,0],[2,.45],[2,4],[1.55,4.45],[2.45,3.55],[2.5,4]]){
  assert.ok(covered(pavement,x,z),JSON.stringify([x,z]));if(x!==2.5)assert.equal(covered(curbs,x,z),false);
 }
 assert.ok(covered(curbs,1.46,4.54));
});
test('all pen stages and facility combinations have disjoint paving and exterior-only borders',()=>{
 for(let pen=0;pen<=5;pen++)for(let tier of [1,3,6,17])for(let n=0;n<4;n++){
  const levels={barn:1,milker:n>=1?1:0,cooler:n>=2?1:0,lab:n>=3?1:0};
  const b=penBounds(pen),plan=landscapingPlan(tier,b,levels),{pavement,curbs,footprints}=roadLayout(plan.paths,tier===1?0:.075);
  const all=[...pavement,...curbs];
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)assert.equal(rectIntersection(all[i],all[j]),null);
  for(const [a,z,c,d] of plan.paths)for(let k=0;k<11;k++){const t=k/10,x=a+(c-a)*t,y=z+(d-z)*t;assert.ok(covered(pavement,x,y));assert.ok(!curbs.some(r=>x>r[0]+1e-7&&x<r[2]-1e-7&&y>r[1]+1e-7&&y<r[3]-1e-7));}
  if(tier===3){for(const {rect:r} of brickLayout(pavement)){assert.ok(covered(footprints,(r[0]+r[2])/2,(r[1]+r[3])/2));assert.ok(curbs.every(c=>!rectIntersection(r,c)));}}
 }
});
