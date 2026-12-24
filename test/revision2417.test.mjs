import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cowAppearance} from '../dist/farm-rules.mjs';
test('cow passports still follow unlocked city and completed herd levels',()=>{
 assert.equal(cowAppearance(9,0),0);
 assert.equal(cowAppearance(1,1),0);
 assert.equal(cowAppearance(2,1),1);
 assert.equal(cowAppearance(3,2),2);
 assert.equal(cowAppearance(20,19),19);
});
test('specialist is in the same shortcut layout rather than a fixed overlay',()=>{
 const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8'),css=readFileSync(new URL('../dist/style.css',import.meta.url),'utf8');
 const start=html.indexOf('<div class="farm-shortcuts">'),end=html.indexOf('<div class="farm-clock"',start);
 assert.ok(html.slice(start,end).includes('id="expert-jump"'));
 assert.equal((html.match(/id="expert-jump"/g)||[]).length,1);
 assert.match(css,/\.farm-shortcuts>#expert-jump\.expert-farm-jump\{position:relative!important;inset:auto!important/);
});
