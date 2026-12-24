import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dryTreePosition} from '../dist/landscape-layout.mjs';
import {fitFarmCamera,clampFarmView,defaultFarmZoom} from '../dist/seasons.mjs';
import {penBounds} from '../dist/farm-rules.mjs';
test('capital avenue is kept free of pine trunks and crowns',()=>{
 const city={theme:'capital',index:19};for(let x=-45;x<=45;x+=5){assert.equal(dryTreePosition(city,x,-8.9,3),false);assert.equal(dryTreePosition(city,x,-8.9+1.6,3),false);assert.equal(dryTreePosition(city,x,-8.9+3.1,3),true);}
});
test('wide camera keeps a finite bounded composition and normal mobile fit',()=>{
 const l={cow:8,barn:1,milker:2,cooler:1,lab:1,territory:3},b=penBounds(4);
 for(const aspect of [.4,.75,1,1.45,1.8,2.35]){
  const frame=fitFarmCamera(l,b,aspect),v=clampFarmView(frame,b,aspect,{x:frame.target[0],z:frame.target[2],zoom:defaultFarmZoom(aspect)});
  assert.ok(Number.isFinite(v.radius)&&v.radius>0);assert.ok(v.x>=-9&&v.x<=11);assert.ok(v.z>=-8&&v.z<=Math.max(12.1,b.front+1));
 }
});
test('desktop layout includes full viewport, separate game dock, and fullscreen feature without changing mobile media rules',()=>{
 const css=readFileSync(new URL('../dist/style.css',import.meta.url),'utf8'),html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
 assert.match(css,/@media\(min-width:760px\) and \(min-height:450px\)/);assert.match(css,/\.game-shell\{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none/);
 assert.match(html,/id="fullscreen-game"/);assert.match(html,/Version|Версия 2\.4\.1/);
});
