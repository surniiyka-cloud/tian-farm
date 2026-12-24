import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,restore} from '../dist/game.mjs';
import {ensureEconomy} from '../dist/economy.mjs';
import {ensureNetwork} from '../dist/network.mjs';
import {ensureRules,stageProgress} from '../dist/farm-rules.mjs';
import {ensureCampaign} from '../dist/campaign.mjs';
import {cityAwardDefinitions,cityAchievements,claimCityAchievement} from '../dist/city-achievements.mjs';
import {ensureProduction,milkBatch} from '../dist/production.mjs';
function farm(){const s=fresh();ensureEconomy(s,true);ensureNetwork(s);ensureRules(s);ensureCampaign(s);return s;}
test('each city has two more distinct objectives than the previous, with later farm level unlocks',()=>{for(let c=0;c<20;c++){const d=cityAwardDefinitions(c);assert.equal(d.length,18+2*c);assert.equal(new Set(d.map(x=>x.key)).size,d.length);assert.ok(d.some(x=>x.minLevel>1));assert.ok(d.every(x=>x.goal>0&&x.reward>0));}const s=farm(),first=cityAchievements(s).filter(a=>a.unlocked).length;s.levels.cow=4;assert.ok(cityAchievements(s).filter(a=>a.unlocked).length>first);});
test('local achievement claims never use other farms, persist and cannot be claimed twice',()=>{const s=farm();s.levels.cow=1;ensureProduction(s).market=true;assert.ok(milkBatch(s));const p=ensureProduction(s);assert.equal(p.cycles,1);assert.equal(p.totalMilk,5);const cow=cityAchievements(s).find(a=>a.key==='first-cow');assert.ok(cow.ready);const old=s.money;assert.ok(claimCityAchievement(s,cow.id));assert.equal(s.money,old+cow.reward);assert.equal(claimCityAchievement(s,cow.id),0);s.network.farms.kirov={levels:{...s.levels},milk:s.milk,production:{...p}};s.network.unlocked.push('kazan');s.network.active='kazan';s.levels.cow=0;s.production={...p,totalMilk:0,cycles:0,raw:0};assert.ok(!cityAchievements(s,'kazan').find(a=>a.key==='first-cow').ready);assert.ok(cityAchievements(s,'kirov').find(a=>a.key==='first-cow').claimed);assert.equal(claimCityAchievement(s,'city:moscow:first-cow'),0);let r=restore(JSON.stringify(s),s.last).state;assert.ok(cityAchievements(r,'kirov').find(a=>a.key==='first-cow').claimed);assert.equal(r.network.farms.kirov.production.totalMilk,5);});
test('appearance caps turn green/full without city hints; numerical improvement unaffected',()=>{for(const [id,n,city] of [['cow',8,0],['barn',8,0],['care',15,0],['cooler',2,0],['staff',1,0],['pen',4,0]]){const p=stageProgress(id,n,city);assert.equal(p.percent,100,id);assert.equal(p.label,'Максимальный облик');}assert.equal(stageProgress('cow',5,0).percent,100);});
