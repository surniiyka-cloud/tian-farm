import test from 'node:test';
import assert from 'node:assert/strict';
import {freshRanked,applyRankedCommands,rankProgress,advanceRanked} from '../dist/ranked-engine.mjs';
import {economyPrice,buyEconomic} from '../dist/economy.mjs';
import {investmentProgress} from '../dist/upgrade-investments.mjs';
import {objectStage} from '../dist/farm-rules.mjs';
test('four payments, higher final payment, same normal cost after appearance changes',()=>{
 const s=freshRanked();s.network.active='kazan';Object.assign(s.levels,{cow:8,barn:1,cooler:1,staff:1});s.money=100000;
 const cost=economyPrice(s,'staff'),stage=objectStage('staff',1,1);
 for(let i=1;i<=3;i++){assert.equal(economyPrice(s,'staff'),cost);assert.ok(buyEconomic(s,'staff'));assert.equal(s.levels.staff,1);assert.equal(objectStage('staff',s.levels.staff,1),stage);assert.equal(investmentProgress(s,'staff').percent,i*25);}
 assert.ok(economyPrice(s,'staff')>cost);assert.ok(buyEconomic(s,'staff'));assert.equal(s.levels.staff,2);assert.notEqual(objectStage('staff',2,1),stage);assert.equal(economyPrice(s,'staff'),cost);
});
test('incomplete payments are preserved on restore and not transferred between cities',()=>{
 const s=freshRanked();s.network.active='kazan';Object.assign(s.levels,{cow:8,barn:1,cooler:1,staff:1});s.money=100000;assert.ok(buyEconomic(s,'staff'));
 const next=advanceRanked(s,s.last+100);assert.equal(next.upgradeInvestments.kazan.staff.paid,1);
 s.network.active='kirov';assert.equal(investmentProgress(s,'staff').paid,0);
});
test('server starts empty; rejects injected currency and city unlock, validates purchase and rank',()=>{
 const now=Date.now(),s=freshRanked(now),result=applyRankedCommands(s,[{kind:'grantTestCoins',args:[999999999]},{kind:'travel',args:['moscow']},{kind:'buyEconomic',args:['cow',0]}],now+1000);
 assert.deepEqual(result.results,[false,false,true]);assert.equal(result.state.money,0);assert.equal(result.state.levels.cow,1);assert.equal(result.state.network.active,'kirov');assert.equal(rankProgress(result.state).score,1);
 const repeat=applyRankedCommands(result.state,[{kind:'buyEconomic',args:['cow']},{kind:'sellMarket',args:[99999999]}],now+1001);
 assert.deepEqual(repeat.results,[false,false]);assert.equal(repeat.state.money,0);
});
