import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three/three.module.min.mjs';
import {cities} from '../dist/network.mjs';
import {mainRoad,mainRoadZ,mainRoadPoints,sideRoadX,trafficPlan,roadSurfaceY,roadBridge,polylineDistance,routePose,clientArrivalRoute,clientDepartureRoute,dispatchVisualPose,publicTrafficPose,trafficClearance,drivewayWidth} from '../dist/traffic-layout.mjs';
import {boardPickupVisual} from '../dist/board-pickup-visual.mjs';
import {makeVillage} from '../dist/world-decor.mjs';
import {roadOutlines,roadLayout} from '../dist/path-layout.mjs';
const aerror=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
test('country roads have gradual bends, smooth vehicle headings, and a flat bridge crossing in every city',()=>{
 assert.ok(mainRoadZ(35)-mainRoad.z>1.5);assert.ok(Math.abs(sideRoadX(31)-sideRoadX(15))>1);
 for(const city of cities){const p=trafficPlan(city),b=roadBridge(city);if(b){for(let x=b.rampLeft;x<=b.rampRight;x+=.1)assert.equal(mainRoadZ(x),mainRoad.z);}
  for(const path of [p.main,p.side,p.loading,p.parkingEntry,p.parkingExit,p.foot])for(let i=1;i<path.length;i++)assert.ok(Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])>1e-5);
  for(const path of [clientArrivalRoute,clientDepartureRoute]){let prev=routePose(path,0);for(let i=1;i<=2000;i++){const q=routePose(path,i/2000);assert.ok(aerror(q.yaw,prev.yaw)<.35);assert.ok(!trafficClearance(city,q.x,q.z,.09));prev=q;}}
  for(const dir of [-1,1])for(let x=0;x<136;x+=.25){const q=publicTrafficPose(0,x,dir,0);assert.ok(polylineDistance(mainRoadPoints,q.x,q.z)<mainRoad.width*.5);assert.ok(Number.isFinite(roadSurfaceY(city,q.x)));}
  const pickup={started:1000,arrived:7500,loaded:15000,finished:21500,paid:false};
  for(let t=1000;t<21500;t+=35){const q=boardPickupVisual(pickup,city,t);assert.ok(q&&Number.isFinite(q.yaw)&&!trafficClearance(city,q.x,q.z,.04));}
 }
});
test('all village road meshes are valid across 20 city themes; geometry includes actual curved strip vertices',()=>{
 for(const city of cities){const scene=new T.Scene(),v=makeVillage(scene,city,true,3);v.tick(1,0);v.tick(1.05,0);let count=0;v.root.traverse(m=>{if(!m.isMesh)return;assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));if(m.geometry.index&&m.geometry.attributes.position.count>300)count++;});assert.ok(count>=2,city.id);}
});
test('road outline joins T and L intersections without broken perimeter',()=>{const p=roadLayout([[0,0,8,0,1],[4,0,4,4,1],[4,4,7,4,1]]);const loops=roadOutlines(p.pavement);assert.equal(loops.length,1);assert.ok(loops[0].length>=8);assert.ok(loops[0].flat().every(Number.isFinite));});
