import {test} from 'node:test';import assert from 'node:assert/strict';import {fresh,restore} from '../dist/game.mjs';import {ensureEconomy} from '../dist/economy.mjs';import {ensureProduction} from '../dist/production.mjs';import {ensureNetwork,travel,cities,recordCityOrders} from '../dist/network.mjs';import {boardOrders,fulfillBoard,discardBoard,dailyOrderStatus,nextOrderDay} from '../dist/order-board.mjs';
function farm(){const s=fresh(1000);ensureEconomy(s,true);ensureNetwork(s);s.levels.cow=1;return s;}
test('board has six independent orders, ready only when grade and stock meet requirements',()=>{const s=farm();ensureProduction(s).raw=20;let list=boardOrders(s,1000);assert.equal(list.length,6);assert.ok(list[0].ready&&list[1].ready);assert.ok(!list[2].ready);assert.ok(list[3].lock&&list[5].lock);s.levels.cooler=1;s.levels.lab=1;ensureProduction(s).cooled=30;s.milk=30;list=boardOrders(s,1000);assert.ok(list[3].ready&&list[5].ready);});
test('fulfill consumes only selected amount, gives rewards once, persists until next Moscow day',()=>{const s=farm(),now=1000;ensureProduction(s).raw=20;const o=boardOrders(s,now)[0];assert.equal(fulfillBoard(s,0,now),o.reward);assert.equal(ensureProduction(s).raw,8);assert.equal(s.orders,1);assert.equal(fulfillBoard(s,0,now+1),0);assert.ok(boardOrders(s,now+1)[0].done);assert.equal(dailyOrderStatus(s,now).remaining,5);assert.equal(boardOrders(s,now+1)[1].name,'Пекарня «Хлебный дом»');const {state:r}=restore(JSON.stringify(s),now+1);assert.ok(boardOrders(r,now+2)[0].done);assert.equal(dailyOrderStatus(r,now+2).used,1);assert.equal(fulfillBoard(r,0,now+100000),0);assert.notEqual(boardOrders(r,nextOrderDay(now))[0].name,o.name);assert.equal(dailyOrderStatus(r,nextOrderDay(now)).used,0);assert.equal(boardOrders(r,nextOrderDay(now))[0].done,false);});
test('six orders per CITY, and city switching and reload preserve independent quotas, stock, cooldown and completed slots',()=>{
 const s=farm(),now=1000;s.levels.cooler=1;s.levels.lab=1;
 // An already unlocked Kazan farm, with no fulfilled orders in either city.
 s.network.unlocked.push('kazan');s.network.farms.kazan={levels:{...s.levels},milk:90,production:JSON.parse(JSON.stringify(ensureProduction(s)))};s.network.orders.kazan=0;
 const first=boardOrders(s,now).map(o=>o.name);
 for(let i=0;i<6;i++){s.milk=120;assert.ok(fulfillBoard(s,i,now));recordCityOrders(s,1);}
 assert.equal(dailyOrderStatus(s,now).remaining,0);assert.equal(s.network.orders.kirov,6);assert.ok(travel(s,'kazan'));
 assert.equal(s.milk,90);assert.equal(dailyOrderStatus(s,now).used,0);assert.equal(dailyOrderStatus(s,now).remaining,6);assert.equal(s.network.orders.kazan,0);
 const kaz=boardOrders(s,now);assert.ok(kaz.every(o=>!o.done&&!o.limit));assert.notDeepEqual(kaz.map(o=>o.name),first);
 assert.ok(fulfillBoard(s,0,now));recordCityOrders(s,1);assert.ok(discardBoard(s,2,now));assert.equal(dailyOrderStatus(s,now).remaining,5);
 assert.ok(travel(s,'kirov'));assert.equal(dailyOrderStatus(s,now).remaining,0);assert.equal(s.network.orders.kirov,6);assert.ok(boardOrders(s,now).every(o=>o.done));const balance=s.money;assert.equal(fulfillBoard(s,0,now),0);assert.equal(s.money,balance);
 // Old global counter must not overwrite exact saved per-city slot states.
 s.network.orderDaily={day:0,used:6};
 const {state:r}=restore(JSON.stringify(s),now+1);assert.equal(dailyOrderStatus(r,now+1).remaining,0);assert.ok(travel(r,'kazan'));assert.equal(dailyOrderStatus(r,now+1).remaining,5);assert.equal(r.network.orders.kazan,1);assert.equal(r.network.orders.kirov,6);
 assert.ok(boardOrders(r,now+1)[0].done);assert.equal(boardOrders(r,now+1)[2].wait,45);assert.equal(dailyOrderStatus(r,nextOrderDay(now)).remaining,6);assert.ok(boardOrders(r,nextOrderDay(now)).every(o=>!o.done));assert.ok(travel(r,'kirov'));assert.equal(dailyOrderStatus(r,nextOrderDay(now)).remaining,6);
});
test('all twenty towns offer distinct local customer lists and regional volume, new day refreshes unfilled orders too',()=>{
 const s=farm(),now=1000;let sets=new Set(),vols=new Set();s.levels.cooler=1;s.levels.lab=1;s.network.unlocked=cities.map(c=>c.id);
 for(const city of cities){s.network.active=city.id;const orders=boardOrders(s,now);sets.add(JSON.stringify(orders.map(o=>o.name)));vols.add(JSON.stringify(orders.map(o=>o.milk)));assert.ok(orders.every(o=>!o.done&&!o.limit));assert.notDeepEqual(boardOrders(s,nextOrderDay(now)).map(o=>o.name),orders.map(o=>o.name));}
 assert.equal(sets.size,20);assert.equal(vols.size,20);
});
test('discard starts cooldown without charging money or changing other slots',()=>{const s=farm();const money=s.money;assert.ok(discardBoard(s,2,1000));assert.equal(s.money,money);assert.equal(boardOrders(s,1000)[2].wait,45);assert.equal(boardOrders(s,1000)[1].wait,0);assert.ok(!discardBoard(s,2,2000));assert.ok(!discardBoard(s,3,2000));});
