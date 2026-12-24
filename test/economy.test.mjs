import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,restore} from '../dist/game.mjs';
import {ensureEconomy,buyEconomic,economyPrice,saleQuote,sellMarket,marketOrder,fulfillMarket,marketUnitPrices} from '../dist/economy.mjs';
import {ensureNetwork,cityStatus,recordCityOrders,recordCityRevenue,travel} from '../dist/network.mjs';
import {ensureProduction,advanceProduction,startLab,runLabCheck,releaseLab,LAB_CHECKS} from '../dist/production.mjs';
test('new farm is empty and initial funds only buy one cow; equipment requires prior development',()=>{
 const s=fresh();ensureEconomy(s,true);ensureNetwork(s);assert.equal(s.money,30);assert.deepEqual(s.levels,{cow:0,barn:0,milker:0,cooler:0,lab:0});
 advanceProduction(s,120);assert.equal(saleQuote(s).total,0);assert.equal(buyEconomic(s,'barn'),false);
 assert.ok(buyEconomic(s,'cow'));assert.equal(s.money,0);assert.equal(s.levels.cow,1);assert.equal(buyEconomic(s,'cow'),false);
 advanceProduction(s,1);assert.equal(saleQuote(s).items.raw,5);assert.equal(sellMarket(s),10);
});
test('all quality grades can sell independently; premium contracts use tested milk only',()=>{
 const s=fresh();ensureEconomy(s,true);ensureNetwork(s);s.levels={cow:4,barn:1,milker:1,cooler:1,lab:1};
 const p=ensureProduction(s);p.raw=20;p.cooled=35;
 assert.equal(marketOrder(s,true).ready,false);assert.equal(marketOrder(s).ready,true);assert.ok(fulfillMarket(s,false));
 const price=marketUnitPrices(s);assert.ok(price.raw<price.chilled&&price.chilled<price.certified);
 p.cooled=80;assert.ok(startLab(s));assert.ok(runLabCheck(s,'test'));advanceProduction(s,2);assert.ok(marketOrder(s,true).ready);assert.ok(fulfillMarket(s,true));
});
test('new city unlock requires real revenue, several orders and equipment; travel starts with an empty plot',()=>{
 const s=fresh();ensureEconomy(s,true);ensureNetwork(s);s.levels={cow:4,barn:1,milker:1,cooler:1,lab:5};
 assert.equal(cityStatus(s,'kazan'),'locked');recordCityOrders(s,6);assert.equal(cityStatus(s,'kazan'),'locked');recordCityRevenue(s,1800);assert.equal(cityStatus(s,'kazan'),'available');
 assert.ok(travel(s,'kazan'));assert.deepEqual(s.levels,{cow:0,barn:0,milker:0,cooler:0,lab:0});assert.equal(s.network.farms.kirov.levels.cow,4);assert.ok(travel(s,'kirov'));assert.equal(s.levels.barn,1);
});
test('old farm migrates without wiping money and a saved fresh farm retains separate barn level',()=>{
 const s=fresh(50);s.money=1000;s.levels.cow=4;ensureEconomy(s,false);ensureNetwork(s);assert.equal(s.money,1000);assert.equal(s.levels.cow,5);assert.equal(s.levels.barn,4);
 const restored=restore(JSON.stringify(s),50).state;assert.equal(restored.economy,2);assert.equal(restored.levels.barn,4);assert.equal(restored.money,1000);
});
