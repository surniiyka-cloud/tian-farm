import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three/three.module.min.mjs';
import {groundsPlan,makeFarmGrounds,keepGroundsDecoration} from '../dist/farm-grounds.mjs';
import {penBounds} from '../dist/farm-rules.mjs';
import {wildlifePaths} from '../dist/world-development.mjs';
import {dryTreePosition} from '../dist/landscape-layout.mjs';

const themes=['forest','volga','ural','forest','ural','siberia','siberia','siberia','field','south','south','south','south','field','forest','field','volga','north','north','capital'];
const distance=(x,z,a,b,c,d)=>{const dx=c-a,dz=d-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a-dx*t,z-b-dz*t);};
function level(stage,pen){return {cow:Math.max(1,pen*2+1),barn:stage>0?1:0,milker:stage>1?1:0,cooler:stage>1?1:0,lab:stage>2?1:0,pen,territory:stage===3?17:0};}
test('yard grounds adapt to all city and paddock stages without crossing pen or river',()=>{
 for(let index=0;index<themes.length;index++)for(let pen=0;pen<=5;pen++)for(let stage=0;stage<4;stage++){
  const city={index,theme:themes[index]},b=penBounds(pen,index),p=groundsPlan(city,level(stage,pen),b,{paid:stage===0?0:3,city:index},[]);
  const where=[index,pen,stage].join(':');
  assert.ok(p.fences.length>=16,where);assert.equal(p.entry.length,2,where);
  for(const [a,b,c,d] of p.fences)for(const r of [0,.25,.5,.75,1])assert.ok(dryTreePosition(city,a+(c-a)*r,b+(d-b)*r,.405),where);
  for(const lane of p.lanes)for(let i=1;i<lane.points.length;i++){const [x,z]=lane.points[i-1],[X,Z]=lane.points[i];for(let j=0;j<=20;j++){
    const t=j/20,a=x+(X-x)*t,c=z+(Z-z)*t;
    assert.ok(!(a>b.left+.05&&a<b.right-.05&&c>b.back+.08&&c<b.front-.05),where);
  }}
  for(const path of wildlifePaths(city,b,[],dryTreePosition))for(let i=1;i<path.length;i++){
    const [a,c]=path[i-1],[x,z]=path[i];
    for(let j=0;j<=20;j++){const f=j/20,X=a+(x-a)*f,Z=c+(z-c)*f;
      assert.ok(p.fences.every(q=>distance(X,Z,...q)>=.35),where);
      assert.ok([...p.shrubs,...p.features].every(q=>Math.hypot(X-q.x,Z-q.z)>=q.r+.28),where);
    }
  }
  for(const [a,b,c,d] of p.fences)assert.equal(keepGroundsDecoration(p,(a+c)/2,(b+d)/2,.1),false,where);
 }
});
test('geometry is batched, finite, and does not appear before first cow',()=>{
 for(const index of [0,1,19])for(const pen of [0,5])for(const stage of [0,3]){
  const city={index,theme:themes[index]},b=penBounds(pen,index),scene=new T.Scene(),v=makeFarmGrounds(scene,city,level(stage,pen),b,true,{paid:3,city:index});
  assert.ok(v.root.children.length>=2&&v.root.children.length<=3);
  assert.ok(v.root.children.reduce((sum,m)=>sum+m.geometry.index.count/3,0)<35000);
  for(const m of v.root.children)for(const key of ['position','normal','color'])assert.ok(m.geometry.attributes[key].array.every(Number.isFinite));
 }
 const city={index:0,theme:'forest'},v=makeFarmGrounds(new T.Scene(),city,{cow:0},penBounds(0),true);
 assert.equal(v.root.children.length,0);assert.equal(v.plan,null);
});
