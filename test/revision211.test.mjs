import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh} from '../dist/game.mjs';
import {ensureProduction,refillCare} from '../dist/production.mjs';
import {farmPlan,workerRoute} from '../dist/farm-rules.mjs';
import {holdDelay,holdStep,refillAmount} from '../dist/hold-care.mjs';
test('manual refill grows in timed increments, only completed reservoirs count as care',()=>{const s=fresh();s.rulesRevision=3;s.levels.cow=1;s.campaign={stats:{careActions:0}};const p=ensureProduction(s);p.feed=0;p.water=45;assert.equal(refillCare(s,'feed',0),0);assert.equal(refillCare(s,'feed',refillAmount),10);assert.equal(p.feed,10);assert.equal(p.water,45);assert.equal(s.campaign.stats.careActions,0);for(let i=0;i<9;i++)refillCare(s,'feed',refillAmount);assert.equal(p.feed,100);assert.equal(s.campaign.stats.careActions,1);assert.equal(refillCare(s,'feed',refillAmount),0);assert.equal(s.campaign.stats.careActions,1);assert.ok(holdDelay>=250&&holdStep>=150);});
test('lab no longer obscures cooler, centered path leads to front',()=>{assert.ok(farmPlan.lab.x-farmPlan.cooler.x>4.4);assert.ok(Math.abs(farmPlan.lab.z-farmPlan.cooler.z)<.2);assert.deepEqual(workerRoute('lab').at(-1),[farmPlan.lab.x,farmPlan.lab.front]);});
test('hold control ignores taps, fills progressively, and cancels immediately on release',async()=>{
 const {bindCareHold}=await import('../dist/hold-care.mjs');
 const listeners=new Map(),eventRoot={addEventListener:(type,fn)=>listeners.set('root:'+type,fn)},w={addEventListener:(type,fn)=>listeners.set('window:'+type,fn)},d={hidden:false,addEventListener:(type,fn)=>listeners.set('document:'+type,fn)};
 const oldWindow=globalThis.window,oldDoc=globalThis.document,oldTimeout=globalThis.setTimeout,oldClear=globalThis.clearTimeout;
 let pending=null;
 try{
  globalThis.window=w;globalThis.document=d;globalThis.setTimeout=(fn,ms)=>{pending={fn,ms};return 1;};globalThis.clearTimeout=()=>{pending=null;};
  const s=fresh();s.rulesRevision=3;s.levels.cow=1;const p=ensureProduction(s);p.water=20;
  const button={dataset:{refill:'water'},disabled:false,classList:{add(){},remove(){}},isConnected:true,getClientRects:()=>[{}],setPointerCapture(){},closest:()=>button};
  const event={target:button,button:0,isPrimary:true,pointerId:1,preventDefault(){},stopImmediatePropagation(){}};
  bindCareHold(eventRoot,{getState:()=>s,action:fn=>fn()});
  listeners.get('root:pointerdown')(event);assert.equal(pending.ms,holdDelay);listeners.get('window:pointerup')(event);assert.equal(p.water,20);assert.equal(pending,null);
  listeners.get('root:pointerdown')(event);pending.fn();assert.equal(p.water,30);assert.equal(pending.ms,holdStep);pending.fn();assert.equal(p.water,40);
  listeners.get('window:pointercancel')(event);assert.equal(pending,null);assert.equal(p.water,40);
  listeners.get('root:pointerdown')(event);d.hidden=true;listeners.get('document:visibilitychange')();assert.equal(pending,null);
 }finally{globalThis.window=oldWindow;globalThis.document=oldDoc;globalThis.setTimeout=oldTimeout;globalThis.clearTimeout=oldClear;}
});
