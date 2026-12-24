import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,tap,sell,buy,advance,capacity,perTap,perSecond,order,fulfill,restore,price} from '../dist/game.mjs';
test('first session can reach automation through milk sales',()=>{
  const s=fresh();for(let i=0;i<15;i++)tap(s);assert.equal(sell(s),30);assert.ok(buy(s,'cow'));assert.equal(perTap(s),2);
  for(let i=0;i<15;i++)tap(s);assert.equal(sell(s),60);assert.ok(buy(s,'milker'));assert.equal(s.money,0);assert.equal(perSecond(s),1.2);advance(s,10);assert.equal(s.milk,12);
});
test('storage cap, fractional sales and unaffordable purchases preserve resources',()=>{
  const s=fresh();assert.equal(buy(s,'cow'),false);assert.equal(buy(s,'unknown'),false);s.levels.milker=1;advance(s,500);assert.equal(s.milk,capacity(s));assert.equal(tap(s),0);assert.equal(sell(s),200);s.milk=.7;assert.equal(sell(s),0);assert.equal(s.milk,.7);assert.ok(buy(s,'cooler'));assert.equal(capacity(s),250);assert.equal(price(s,'cooler'),200);
});
test('order requires milk and pays premium without duplicate claims',()=>{
  const s=fresh();assert.equal(fulfill(s),0);const o=order(s);assert.equal(o.milk,25);assert.equal(o.reward,75);s.milk=25;assert.equal(fulfill(s),75);assert.equal(s.orders,1);assert.equal(s.milk,0);assert.equal(fulfill(s),0);assert.equal(s.money,75);
});
test('offline progress is capped at two hours and tank capacity',()=>{
  const now=100000000,s=fresh(now-86400000);s.levels.milker=1;s.levels.cooler=100;
  const r=restore(JSON.stringify(s),now);assert.equal(r.offline,7200);assert.equal(r.state.last,now);
  s.levels.cooler=0;assert.equal(restore(JSON.stringify(s),now).offline,100);
  s.last=now+1000;assert.equal(restore(JSON.stringify(s),now).offline,0);
});
test('invalid saves recover and valid saves retain upgrades and balances',()=>{
  assert.deepEqual(restore('{broken',100).state,fresh(100));const s=fresh(50);s.money=100;s.levels.cow=2;assert.equal(restore(JSON.stringify(s),100).state.levels.cow,2);s.money=-1;assert.deepEqual(restore(JSON.stringify(s),100).state,fresh(100));
});
import {KEY} from '../dist/game.mjs';
test('v1 save from the original prototype retains all progress after the redesign',()=>{
  const legacy={version:1,money:321,milk:47,earned:900,collected:345,taps:100,orders:2,levels:{cow:3,milker:2,cooler:2,lab:1},last:10000,seen:true};
  assert.equal(KEY,'tian-farm-v1');
  assert.deepEqual(restore(JSON.stringify(legacy),10000),{state:legacy,offline:0});
});

import {grantTestCoins,TEST_BONUS_ID} from '../dist/game.mjs';
test('testing grant adds exactly one million once, preserves progress and earned revenue',()=>{
  const s=fresh(50);s.money=123;s.earned=512;s.levels.cow=4;
  assert.equal(grantTestCoins(s,null),false);
  assert.equal(grantTestCoins(s,TEST_BONUS_ID),true);
  assert.equal(s.money,1_000_123);assert.equal(s.earned,512);assert.equal(s.levels.cow,4);
  const loaded=restore(JSON.stringify(s),50).state;
  assert.equal(grantTestCoins(loaded,TEST_BONUS_ID),false);assert.equal(loaded.money,1_000_123);
});

import {grantTestLevels} from '../dist/game.mjs';
test('testing grant raises every branch to level 50, keeps balances and survives reload',()=>{
  const s=fresh(50);s.money=1000123;s.earned=512;s.levels.cow=4;
  assert.equal(grantTestLevels(s,null),false);
  assert.equal(grantTestLevels(s,'50'),true);
  assert.deepEqual(s.levels,{cow:50,milker:50,cooler:50,lab:50});
  assert.equal(s.money,1000123);assert.equal(s.earned,512);
  const loaded=restore(JSON.stringify(s),50).state;
  assert.equal(grantTestLevels(loaded,'50'),false);assert.deepEqual(loaded.levels,s.levels);
  loaded.levels.cow=51;assert.equal(grantTestLevels(loaded,'50'),false);assert.equal(loaded.levels.cow,51);
});
