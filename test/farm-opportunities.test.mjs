import test from 'node:test';
import assert from 'node:assert/strict';
import {freshRanked,applyRankedCommands} from '../dist/ranked-engine.mjs';
import {ensureProduction} from '../dist/production.mjs?v=2421';
import {situationOffer,chooseSituation,dismissSituation,auctionOffer,fulfillAuction,cleanOpportunities} from '../dist/farm-opportunities.mjs?v=2423';

const now=Date.UTC(2026,11,25,9);
function farm(){
 const s=freshRanked(now);s.tutorial={version:1,finished:true,dismissed:true,feed:true,water:true,map:true};
 s.levels.cow=1;s.levels.barn=1;s.money=1000;s.network.orders.kirov=1;
 const p=ensureProduction(s);p.raw=20;p.feed=55;p.water=45;p.milkingLeft=12;
 return s;
}
test('situation is optional: actual resource, ownership, replay and daily city status',()=>{
 let s=farm(),p=ensureProduction(s),ev=situationOffer(s,now);
 assert.equal(chooseSituation(s,'forged','share',now),false);
 assert.equal(chooseSituation(s,ev.token,'demo',now),false);
 const share=ev.choices.find(c=>c.id==='share'),rep=s.campaign.rep;
 assert.ok(chooseSituation(s,ev.token,'share',now));assert.equal(p.raw,20-share.milk);assert.equal(s.campaign.rep,rep+3);
 assert.equal(chooseSituation(s,ev.token,'share',now),false);assert.equal(situationOffer(s,now),null);
 assert.equal(cleanOpportunities(s.opportunities).cities.kirov.status,'done');
 s=farm();ev=situationOffer(s,now);s.campaign.owned.push(ev.product);
 assert.ok(chooseSituation(s,ev.token,'demo',now));assert.equal(s.opportunities.cities.kirov.choice,'demo');
 s=farm();ev=situationOffer(s,now);const service=ev.choices.find(c=>c.id==='service'),money=s.money;
 assert.ok(service.enabled);assert.ok(chooseSituation(s,ev.token,'service',now));assert.equal(s.money,money-service.cost);
 s=farm();ev=situationOffer(s,now);assert.equal(dismissSituation(s,ev.token,now),true);assert.equal(situationOffer(s,now),null);assert.equal(s.money,1000);
});
test('auction accepts no monetary stakes; server-side price step, stock, cooldown and replay',()=>{
 const s=farm(),p=ensureProduction(s),w=auctionOffer(s,now);
 assert.equal(w.status,'waiting');assert.equal(fulfillAuction(s,'forged','regular',now),0);
 const a=auctionOffer(s,w.arrival);assert.equal(a.bids.length,1);assert.equal(a.bids[0].grade,'any');assert.ok(a.bids[0].milk<=10);
 const later=a.started+Math.floor((a.deadline-a.started)*.6),b=auctionOffer(s,later,{activate:false});
 assert.ok(b.bids[0].reward<a.bids[0].reward);assert.equal(a.offerId,b.offerId);assert.notEqual(a.token,b.token);
 assert.equal(fulfillAuction(s,a.token,'regular',later),0);assert.equal(p.raw,20);
 s.opportunities=cleanOpportunities(s.opportunities);assert.equal(fulfillAuction(s,b.token,'premium',later),0);
 const oldMoney=s.money,oldOrders=s.orders;
 assert.equal(fulfillAuction(s,b.token,'regular',later),b.bids[0].reward);
 assert.equal(s.money,oldMoney+b.bids[0].reward);assert.equal(s.orders,oldOrders+1);assert.equal(p.raw,20-b.bids[0].milk);
 assert.equal(fulfillAuction(s,b.token,'regular',later),0);assert.equal(auctionOffer(s,later+86400000),null);assert.equal(auctionOffer(s,later+2*86400000).status,'waiting');
});
test('premium bids only with current grade stock; expired or unfulfilled bids cannot pay',()=>{
 const s=farm(),p=ensureProduction(s);s.levels.cooler=1;p.cooled=10;
 const w=auctionOffer(s,now),a=auctionOffer(s,w.arrival);
 assert.equal(a.bids.length,2);assert.equal(a.bids[1].grade,'chilled');p.cooled=0;
 assert.equal(fulfillAuction(s,a.token,'premium',a.started+1),0);
 assert.equal(fulfillAuction(s,a.token,'regular',a.deadline),0);assert.equal(auctionOffer(s,a.deadline),null);
 const beginner=farm();beginner.tutorial={version:1,finished:false,dismissed:false,feed:false,water:false,map:false};
 assert.equal(situationOffer(beginner,now),null);assert.equal(auctionOffer(beginner,now),null);
});
test('ranked command integration validates actual offers and restores cooldowns',()=>{
 let s=farm(),res=applyRankedCommands(s,[],now);s=res.state;
 const ev=situationOffer(s,now),share=ev.choices.find(c=>c.id==='share'),rep=s.campaign.rep;
 res=applyRankedCommands(s,[{kind:'chooseSituation',args:['forged','share']},{kind:'chooseSituation',args:[ev.token,'demo']},{kind:'chooseSituation',args:[ev.token,'share']},{kind:'chooseSituation',args:[ev.token,'share']}],now);
 assert.deepEqual(res.results,[false,false,true,false]);assert.equal(res.state.campaign.rep,rep+3);assert.equal(res.state.production.raw,s.production.raw-share.milk);
 s=res.state;const arrival=s.opportunities.auction.arrival;s.last=arrival;
 res=applyRankedCommands(s,[],arrival);s=res.state;const a=auctionOffer(s,arrival,{activate:false});assert.equal(a.status,'open');
 const money=s.money;
 res=applyRankedCommands(s,[{kind:'fulfillAuction',args:['forged','regular']},{kind:'fulfillAuction',args:[a.token,'regular']},{kind:'fulfillAuction',args:[a.token,'regular']}],arrival);
 assert.deepEqual(res.results,[false,true,false]);assert.equal(res.state.money,money+a.bids[0].reward);assert.equal(res.state.opportunities.auction.status,'sold');
});
