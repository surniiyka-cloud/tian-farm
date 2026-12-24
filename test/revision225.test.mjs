import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {shopProducts} from '../dist/catalog.mjs';
test('all stocked images exist and their rendered box never expands an intrinsic grid track',()=>{
 const css=readFileSync(new URL('../dist/style.css',import.meta.url),'utf8');
 assert.match(css,/\.product-art\{position:relative;display:block;padding:0;overflow:hidden\}/);
 assert.match(css,/\.product-card \.product-art img\{position:absolute;inset:6px;[^}]*width:calc\(100% - 12px\);height:calc\(100% - 12px\);[^}]*object-fit:contain;object-position:center/);
 assert.match(css,/#panel-upgrades \.upgrade \.upgrade-art img,#panel-upgrades #upgrade-lab \.upgrade-art img\{position:absolute;inset:0;[^}]*object-fit:contain/);
 assert.equal(shopProducts.length,27);
 for(const p of shopProducts){const path=p.image?'products/'+p.image+'.webp':p.photo.slice(2);assert.ok(existsSync(new URL('../dist/'+path,import.meta.url)),p.name);}
});
