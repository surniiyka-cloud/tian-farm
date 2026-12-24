import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {coolerCard,labCard,milkerCard,feederCard,drinkerCard,staffCard,territoryCard} from '../dist/passports.mjs';
test('object introduction artwork is sized by its frame, with explicit padding and non-cropping centered object fit',()=>{
 const css=readFileSync(new URL('../dist/style.css',import.meta.url),'utf8');
 assert.match(css,/\.intro-art-wrap\{position:relative;[^}]*display:block/);
 assert.match(css,/\.intro-art-wrap img\{position:absolute;inset:8px;[^}]*width:calc\(100% - 16px\);height:calc\(100% - 16px\);[^}]*object-fit:contain;object-position:center/);
 for(const fn of [coolerCard,labCard,milkerCard,feederCard,drinkerCard,staffCard,territoryCard])for(const i of [0,4,9,14,19])assert.ok(existsSync(new URL('../dist/'+fn(i).replace('./',''),import.meta.url)));
});
