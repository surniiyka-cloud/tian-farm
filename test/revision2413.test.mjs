import test from 'node:test';
import assert from 'node:assert/strict';
import {development,developmentPlan,developmentClearance,villagePlan,villageClearance,developmentThresholds} from '../dist/world-development.mjs';
import {cities} from '../dist/network.mjs';
import {riverProfile,dryTreePosition} from '../dist/landscape-layout.mjs';
import {roadBridge,roadSurfaceY,trafficClearance,dispatchVisualPose,clientArrivalRoute,clientDepartureRoute,routePose,trafficPlan,approachPath} from '../dist/traffic-layout.mjs';
import {penBounds} from '../dist/farm-rules.mjs';
import {readFileSync} from 'node:fs';
test('every farm grade is computed from the actual cumulative upgrade level',()=>{
 for(let grade=0;grade<6;grade++){const n=developmentThresholds[grade];assert.equal(development({cow:n}).grade,grade);assert.equal(development({cow:n}).percent,grade===5?100:0);}
 assert.equal(development({cow:2}).grade,0);
});
test('support infrastructure is outside the animal pen, and its entrance changes with pen expansion',()=>{
 for(let i=0;i<20;i++)for(let pen=0;pen<=5;pen++){const b=penBounds(pen,i),p=developmentPlan({cow:50},b);for(const q of [p.entrance,p.service,p.parking,p.annex,p.solar]){assert.ok(q.x<b.left||q.x>b.right||q.z>b.front||q.z<b.back);assert.equal(developmentClearance(p,q.x,q.z),false);}
 assert.ok(p.entrance.z>b.front);}
});
test('settlement houses remain dry and the main road crosses every river on a connected raised bridge',()=>{
 for(const city of cities){const p=villagePlan(city);for(const h of p.houses){assert.equal(villageClearance(city,h.x,h.z,1),false);assert.ok(h.z<-10);if(p.wet){const r=riverProfile(h.z,city.index);assert.ok(Math.abs(h.x-r.center)>r.halfWidth+1.25,city.id);}}
 if(p.wet){const bridge=roadBridge(city);assert.ok(bridge.rampLeft>p.road.left&&bridge.rampRight<p.road.right);for(const z of [p.road.z-p.road.width/2,p.road.z,p.road.z+p.road.width/2]){const r=riverProfile(z,city.index);assert.ok(bridge.left<r.center-r.halfWidth&&bridge.right>r.center+r.halfWidth);}assert.ok(roadSurfaceY(city,(bridge.left+bridge.right)/2)>.25);assert.equal(roadSurfaceY(city,bridge.rampLeft),.075);assert.equal(roadSurfaceY(city,bridge.rampRight),.075);}
 assert.equal(villageClearance(city,0,p.road.z,1),false);}
});
test('grade milestone has a whole-farm camera reveal, and background models have no click actions',()=>{
 const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
 assert.match(read('app.mjs'),/after\.grade>before/);assert.match(read('app.mjs'),/grade\?'development':id/);assert.match(read('farm3d.mjs'),/id==='development'\)selected=\[pen,buildings/);assert.match(read('farm3d.mjs'),/village\?\.tick/);assert.doesNotMatch(read('world-decor.mjs'),/userData\.action\s*=/);
});

test('actual loading route, client bay and pedestrian approach join the road network',()=>{for(const city of cities){const b=penBounds(5,city.index),p=trafficPlan(city),walk=approachPath(b,city);assert.deepEqual(walk.at(-1),p.foot[0]);assert.equal(trafficClearance(city,...p.side[0],.1),false);const dep={departure:1000,arrival:31000};const a=dispatchVisualPose(dep,1000),z=dispatchVisualPose(dep,31000);assert.ok(Math.abs(a.x-z.x)<.001&&Math.abs(a.z-z.z)<.001);assert.ok(dispatchVisualPose(dep,5000).x>a.x);assert.deepEqual(clientArrivalRoute.at(-1),clientDepartureRoute[0]);for(const points of [clientArrivalRoute,clientDepartureRoute])for(let i=0;i<=100;i++){const q=routePose(points,i/100);assert.ok(Number.isFinite(q.x)&&Number.isFinite(q.z)&&Number.isFinite(q.yaw));assert.ok(q.x>b.right+.50||q.z>b.front+1.0||q.z<b.back-1.0);}}});
