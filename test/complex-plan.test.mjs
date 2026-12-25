import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three/three.module.min.mjs';
import {cities} from '../dist/network.mjs';
import {complexPlan} from '../dist/complex-plan.mjs';
import {makeComplex} from '../dist/production-complex.mjs';
import {groundsPlan} from '../dist/farm-grounds.mjs';
import {penBounds} from '../dist/farm-rules.mjs';
import {trafficClearance,riverProfile} from '../dist/traffic-layout.mjs';
import {fitFarmCamera} from '../dist/seasons.mjs';
const overlap=(a,b)=>Math.abs(a.x-b.x)<(a.width+b.width)*.5&&Math.abs(a.z-b.z)<(a.depth+b.depth)*.5;
test('the active production campus grows without occupying pen, traffic routes or river',()=>{
 for(const city of cities)for(let pen=0;pen<=5;pen++)for(let st=0;st<4;st++){
  const b=penBounds(pen,city.index),levels={cow:Math.max(1,pen*2+1),barn:st>0?1:0,milker:st>1?1:0,cooler:st>1?st-1:0,lab:st>2?1:0,pen,territory:st===3?17:0};
  const p=complexPlan(levels,b,st),g=groundsPlan(city,levels,b,{},[],st),where=[city.id,pen,st].join(':');
  assert.equal(p.modules.filter(m=>m.id==='processing').length,st?1:0,where);
  const penBox={x:(b.left+b.right)/2,z:(b.back+b.front)/2,width:b.width,depth:b.depth};
  for(let i=0;i<p.modules.length;i++){const m=p.modules[i];assert.ok(!overlap(m,penBox),where);assert.ok(p.modules.slice(i+1).every(n=>!overlap(m,n)),where);
   for(const dx of [-1,0,1])for(const dz of [-1,0,1]){const x=m.x+dx*m.width*.5,z=m.z+dz*m.depth*.5;
    assert.ok(trafficClearance(city,x,z,.05),where);
    if(['volga','north'].includes(city.theme)){const r=riverProfile(z,city.index);assert.ok(Math.abs(x-r.center)>r.halfWidth+.10,where);}
   }
  }
  for(const l of g.lanes)for(let k=1;k<l.points.length;k++){const [x,z]=l.points[k-1],[X,Z]=l.points[k];for(let j=0;j<=20;j++){const a=x+(X-x)*j/20,c=z+(Z-z)*j/20;
   assert.ok(!(a>b.left+.05&&a<b.right-.05&&c>b.back+.08&&c<b.front-.05),where);
   if(l.type==='campus')assert.ok(p.modules.every(m=>Math.abs(a-m.x)>=m.width*.5-.05||Math.abs(c-m.z)>=m.depth*.5-.05),where);
  }}
  const frame=fitFarmCamera(levels,b,.5,p);assert.ok(Number.isFinite(frame.radius)&&frame.radius>=8.7,where);
  if(p.edge)assert.ok(frame.edge.front>=p.edge.front,where);
 }
});
test('new plant variants and mature campus use finite, bounded indexed 3D geometry',()=>{
 for(const st of [1,2,3]){
  const levels={cow:50,barn:1,cooler:2,lab:1},city=cities[1],b=penBounds(5,city.index),scene=new T.Scene(),v=makeComplex(scene,levels,b,city,true,st);
  assert.equal(v.plan.modules.length,6);assert.ok(v.targets.some(o=>o.userData.action==='processing'));
  let triangles=0,meshes=0;for(const m of v.root.children){const p=v.plan.modules.find(q=>q.id===m.userData.asset),a=new T.Box3().setFromObject(m);assert.ok(a.min.x>=p.x-p.width/2-.16&&a.max.x<=p.x+p.width/2+.16&&a.min.z>=p.z-p.depth/2-.16&&a.max.z<=p.z+p.depth/2+.16);}
  v.root.traverse(o=>{if(o.isMesh){meshes++;const g=o.geometry;triangles+=(g.index?g.index.count:g.attributes.position.count)/3;assert.ok(g.attributes.position.array.every(Number.isFinite));assert.ok(g.attributes.normal.array.every(Number.isFinite));}});
  assert.ok(meshes<=125);assert.ok(triangles<56000);
  const plant=v.targets.find(o=>o.userData.action==='processing');
  v.tick(1200,{id:'yogurt',finish:2400});assert.equal(plant.userData.processingJob,'yogurt');let products=[];plant.traverse(o=>{if(o.userData.recipe)products.push(o);});assert.deepEqual(products.filter(o=>o.visible).map(o=>o.userData.recipe),['yogurt']);
  v.tick(2500,{id:'yogurt',finish:2400});assert.equal(plant.userData.processingReady,true);assert.equal(plant.userData.processingJob,null);
  v.tick(3000,null);assert.ok(products.every(o=>!o.visible));
 }
 const e=makeComplex(new T.Scene(),{cow:0},penBounds(0),cities[0],true,0);assert.equal(e.root.children.length,0);assert.equal(e.targets.length,0);
});
