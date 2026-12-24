import test from 'node:test';
import assert from 'node:assert/strict';
import {renderPixelRatio,createCanvasResizer,createRenderBudget} from '../dist/display-quality.mjs';
import {isStandalone,setupMobileViewport} from '../dist/mobile-viewport.mjs';
test('native Retina screen gets three device pixels on iPhone, with bounded memory on large screens',()=>{
 for(const [w,h] of [[375,812],[393,852],[402,874]])assert.equal(renderPixelRatio(3,w,h),3);
 const q=renderPixelRatio(3,430,932);assert.ok(q>2.9&&q<=3);
 const large=renderPixelRatio(3,1440,1080);assert.ok(large>1&&large*large*1440*1080<=3600000);
 assert.equal(renderPixelRatio(1,450,900),1);
 assert.ok(renderPixelRatio(3,393,852,{software:true})>1);
});
test('fractional Retina backing store resizes only when CSS size or actual ratio changes',()=>{
 let calls=[];const renderer={setPixelRatio:r=>calls.push(['ratio',r]),setSize:(w,h,layout)=>calls.push(['size',w,h,layout])};
 const host={clientWidth:393,clientHeight:852,dataset:{}};
 const resize=createCanvasResizer(renderer,host,{devicePixelRatio:()=>3});
 assert.equal(resize().changed,true);assert.equal(resize().changed,false);assert.equal(calls.length,2);
 host.clientHeight=853;assert.equal(resize().changed,true);assert.equal(calls.length,3);
 assert.equal(resize(2.5).ratio,2.5);assert.equal(calls.length,5);assert.equal(host.dataset.renderScale,'2.5');
});
test('slow GPU backs off gradually, intermittent pauses do not degrade quality',()=>{
 const budget=createRenderBudget();for(let i=0;i<60;i++)budget.sample(16);assert.equal(budget.cap,3);
 for(let i=0;i<60;i++)budget.sample(42);assert.equal(budget.cap,2.75);
 for(let i=0;i<60;i++)budget.sample(300);assert.equal(budget.cap,2.75);
});
test('installed app viewport follows resize and keeps visible and layout dimensions in sync',()=>{
 const props={},events={},classes=new Set(),doc={documentElement:{clientHeight:810,style:{setProperty:(k,v)=>props[k]=v,removeProperty:k=>delete props[k]},classList:{toggle:(k,on)=>on?classes.add(k):classes.delete(k)}},addEventListener(){}};
 const win={navigator:{standalone:true},innerHeight:852,visualViewport:{scale:1,height:852,addEventListener(){}},addEventListener:(k,fn)=>events[k]=fn};
 assert.equal(isStandalone(win),true);setupMobileViewport(win,doc);assert.equal(props['--installed-height'],'852px');assert.ok(classes.has('installed-app'));
 win.innerHeight=820;win.visualViewport.height=820;events.resize();assert.equal(props['--installed-height'],'820px');
 win.navigator.standalone=false;events.resize();assert.equal(props['--installed-height'],undefined);assert.equal(classes.has('installed-app'),false);
});
