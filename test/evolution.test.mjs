import test from 'node:test';
import assert from 'node:assert/strict';
import {evolution,stageFor,nextStage,tracks} from '../dist/evolution.mjs';
test('every improvement branch controls its own building and reaches new visible stages',()=>{
 const zero={cow:0,milker:0,cooler:0,lab:0};
 for(const id of Object.keys(tracks)){
   assert.equal(stageFor(0),0);assert.equal(stageFor(1),1);assert.equal(stageFor(3),2);assert.equal(stageFor(6),3);assert.equal(stageFor(10),4);assert.equal(stageFor(15),5);
   const v=evolution({...zero,[id]:10});assert.equal(v.stage[id],4);
   for(const other of Object.keys(tracks).filter(k=>k!==id))assert.equal(v.stage[other],0);
   assert.ok(nextStage(10)>10);assert.ok(nextStage(15)>15);assert.equal(stageFor(20),6);assert.equal(stageFor(30),7);assert.equal(stageFor(45),8);assert.equal(nextStage(45),null);
 }
});
test('developed saved farms show buildings and more cows immediately',()=>{
 const v=evolution({cow:14,milker:12,cooler:9,lab:8});
 assert.deepEqual(v.stage,{cow:4,milker:4,cooler:3,lab:3});
 assert.equal(v.herd,5);assert.equal(v.grade,4);
 assert.equal(evolution({cow:0,milker:0,cooler:0,lab:0}).grade,0);
});
