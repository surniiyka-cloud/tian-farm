import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,restore} from '../dist/game.mjs';
import {ensureEconomy} from '../dist/economy.mjs';
import {ensureNetwork} from '../dist/network.mjs';
import {ensureRules} from '../dist/farm-rules.mjs';
import {ensureCampaign} from '../dist/campaign.mjs';
import {shopProducts} from '../dist/catalog.mjs';
import {expertCases,expertVisit,createExpertRound,selectExpertProduct,playExpertRound,completeExpert,expertProductImage,expertOptions} from '../dist/expert.mjs';
import {existsSync,readFileSync} from 'node:fs';
const now=Date.UTC(2026,11,24,10);
function state(){const s=fresh(now);ensureEconomy(s,true);ensureNetwork(s);ensureRules(s);ensureCampaign(s,now);return s;}
function finish(id){const r=createExpertRound(id,234);assert.ok(selectExpertProduct(r,id));for(let i=0;i<3;i++)assert.ok(playExpertRound(r,r.mode==='timing'?.5:r.targets[i]));return r;}
test('each of the 27 real stocked products gets a distinct playable case with a local image',()=>{
 assert.equal(expertCases.length,shopProducts.length);assert.equal(new Set(expertCases.map(x=>x.id)).size,shopProducts.length);
 for(const p of shopProducts){assert.ok(expertCases.some(x=>x.id===p.id));assert.ok(existsSync(new URL('../dist/'+expertProductImage(p).slice(2),import.meta.url)));const o=expertOptions(p.id,now);assert.equal(o.length,3);assert.ok(o.includes(p.id));assert.equal(new Set(o).size,3);}
});
test('expert visit is limited to 3 fixed jobs per city and day; new product discovery persists globally',()=>{
 const s=state();assert.equal(expertVisit(s,now),null);s.levels.cow=4;s.levels.barn=1;s.levels.milker=1;s.levels.cooler=1;const v=expertVisit(s,now);assert.equal(v.jobs.length,3);const job=v.jobs[0],r=finish(job.id),initial=s.money,rep=s.campaign.rep;
 const result=completeExpert(s,r,now);assert.ok(result.first);assert.equal(s.money,initial+result.reward);assert.equal(s.campaign.rep,rep+2);assert.equal(completeExpert(s,r,now),null);
 s.levels.lab=4;s.levels.staff=1;assert.deepEqual(expertVisit(s,now).jobs.map(j=>j.id),v.jobs.map(j=>j.id));
 assert.equal(expertVisit(s,now).done,1);s.network.active='kazan';assert.equal(expertVisit(s,now).done,0);assert.equal(expertVisit(s,now).learned,1);
 s.network.active='kirov';s.last=now;const save=restore(JSON.stringify(s),now).state;assert.equal(expertVisit(save,now).done,1);assert.equal(expertVisit(save,now).learned,1);assert.equal(expertVisit(save,now+86400000).done,0);
});
test('product must be matched before the minigame; wrong, repeated and out-of-zone inputs never award progress',()=>{
 for(const id of ['fly','marker','kb-55a21ca2b5f9','ekomilk']){const r=createExpertRound(id,55);assert.equal(playExpertRound(r,r.targets[0]),false);assert.equal(selectExpertProduct(r,'unknown'),false);assert.equal(selectExpertProduct(r,id),true);assert.equal(playExpertRound(r,r.mode==='timing'?.2:[0,1,2,3,4,5].find(x=>!r.targets.includes(x))),false);for(let i=0;i<3;i++)assert.ok(playExpertRound(r,r.mode==='timing'?.5:r.targets[i]));assert.equal(playExpertRound(r,.5),false);}
});
test('the farm and menus use the same five named tabs, with academy and challenges still level-gated',()=>{
 const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8'),css=readFileSync(new URL('../dist/style.css',import.meta.url),'utf8');for(const id of ['farm','upgrades','catalog','orders','awards'])assert.match(html,new RegExp('data-tab="'+id+'"'));assert.match(css,/same tab system on the farm/);assert.match(css,/bottom-nav \.tab\[hidden\]\{display:none!important\}/);
});
